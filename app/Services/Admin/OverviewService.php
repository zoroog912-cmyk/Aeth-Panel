<?php

namespace Pterodactyl\Services\Admin;

use Carbon\Carbon;
use Throwable;
use GuzzleHttp\Client;
use Pterodactyl\Models\Node;
use GuzzleHttp\Promise\Utils;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Psr\Http\Message\ResponseInterface;

class OverviewService
{
    private const STATUS_CACHE_SECONDS = 5;

    private const CAPACITY_CACHE_DAYS = 30;

    /**
     * Build a live snapshot of panel resource allocation and node connectivity.
     */
    public function snapshot(): array
    {
        $nodes = Node::query()->with('location')->orderBy('name')->get();

        $serverStats = DB::table('servers')
            ->selectRaw(
                'node_id, COUNT(*) as server_count, COALESCE(SUM(memory), 0) as memory, '
                . 'COALESCE(SUM(disk), 0) as disk, COALESCE(SUM(cpu), 0) as cpu'
            )
            ->groupBy('node_id')
            ->get()
            ->keyBy('node_id');

        $wingsStatuses = $this->wingsStatuses($nodes->all());

        $summary = [
            'memory' => ['used' => 0, 'total' => 0],
            'disk' => ['used' => 0, 'total' => 0],
            'cpu' => ['used' => 0, 'total' => 0],
            'nodes' => ['total' => 0, 'online' => 0, 'offline' => 0, 'maintenance' => 0],
            'servers' => 0,
            'cpu_unknown_nodes' => 0,
        ];

        $nodeData = [];

        foreach ($nodes as $node) {
            $stat = $serverStats->get($node->id);
            $serverCount = (int) ($stat->server_count ?? 0);
            $usedMemory = (int) ($stat->memory ?? 0);
            $usedDisk = (int) ($stat->disk ?? 0);
            $usedCpu = (int) ($stat->cpu ?? 0);

            $totalMemory = $this->effectiveLimit((int) $node->memory, (int) $node->memory_overallocate);
            $totalDisk = $this->effectiveLimit((int) $node->disk, (int) $node->disk_overallocate);

            $wings = $wingsStatuses[$node->id] ?? ['online' => false, 'cpu_threads' => null, 'version' => null];
            $online = (bool) ($wings['online'] ?? false);
            $threads = $wings['cpu_threads'] ?? null;
            $totalCpu = !is_null($threads) ? ((int) $threads * 100) : null;

            $maintenance = (bool) $node->maintenance_mode;
            $status = $maintenance ? 'maintenance' : ($online ? 'online' : 'offline');

            $location = $node->location;
            $locationName = $location ? ($location->short ?: $location->long) : null;

            $nodeData[] = [
                'id' => $node->id,
                'name' => $node->name,
                'location' => $locationName,
                'fqdn' => $node->fqdn,
                'url' => route('admin.nodes.view', $node->id),
                'status' => $status,
                'online' => $online,
                'maintenance' => $maintenance,
                'wings_version' => $wings['version'] ?? null,
                'server_count' => $serverCount,
                'memory' => $this->metric($usedMemory, $totalMemory),
                'disk' => $this->metric($usedDisk, $totalDisk),
                'cpu' => $this->metric($usedCpu, $totalCpu),
            ];

            $summary['memory']['used'] += $usedMemory;
            $summary['memory']['total'] += $totalMemory;
            $summary['disk']['used'] += $usedDisk;
            $summary['disk']['total'] += $totalDisk;
            $summary['cpu']['used'] += $usedCpu;
            if (!is_null($totalCpu)) {
                $summary['cpu']['total'] += $totalCpu;
            } else {
                $summary['cpu_unknown_nodes']++;
            }

            $summary['servers'] += $serverCount;
            $summary['nodes']['total']++;
            if ($maintenance) {
                $summary['nodes']['maintenance']++;
            } elseif ($online) {
                $summary['nodes']['online']++;
            } else {
                $summary['nodes']['offline']++;
            }
        }

        $summary['memory'] = $this->metric($summary['memory']['used'], $summary['memory']['total']);
        $summary['disk'] = $this->metric($summary['disk']['used'], $summary['disk']['total']);
        $summary['cpu'] = $this->metric(
            $summary['cpu']['used'],
            $summary['cpu']['total'] > 0 ? $summary['cpu']['total'] : null
        );
        $summary['cpu']['complete'] = $summary['cpu_unknown_nodes'] === 0;
        unset($summary['cpu_unknown_nodes']);

        return [
            'summary' => $summary,
            'nodes' => $nodeData,
            'checked_at' => Carbon::now()->toIso8601String(),
        ];
    }

    /**
     * Resolve resource usage against the allocation limit configured for a node.
     */
    private function effectiveLimit(int $base, int $overallocate): int
    {
        if ($overallocate > 0) {
            return (int) round($base * (1 + ($overallocate / 100)));
        }

        return $base;
    }

    /**
     * Create a metric payload with a percentage when the total is known.
     */
    private function metric(int $used, ?int $total): array
    {
        $percent = null;
        if (!is_null($total) && $total > 0) {
            $percent = round(($used / $total) * 100, 1);
        }

        return [
            'used' => $used,
            'total' => $total,
            'percent' => $percent,
        ];
    }

    /**
     * Fetch the Wings system payload for each node in parallel, using a short-lived cache
     * so polling the admin overview does not constantly hit every daemon.
     */
    private function wingsStatuses(array $nodes): array
    {
        $statuses = [];
        $pending = [];
        $client = null;

        foreach ($nodes as $node) {
            $cached = $this->cachedStatus($node->id);
            if (!is_null($cached)) {
                $statuses[$node->id] = $cached;
                continue;
            }

            try {
                if (is_null($client)) {
                    $client = new Client([
                        'verify' => config('app.env') === 'production',
                        'timeout' => 3.0,
                        'connect_timeout' => 2.0,
                    ]);
                }

                $pending[$node->id] = $client->getAsync($node->getConnectionAddress() . '/api/system?v=2', [
                    'headers' => [
                        'Authorization' => 'Bearer ' . $node->getDecryptedKey(),
                        'Accept' => 'application/json',
                    ],
                ]);
            } catch (Throwable $exception) {
                $statuses[$node->id] = $this->offlineStatus($node->id);
                $this->storeStatus($node->id, $statuses[$node->id]);
            }
        }

        if (empty($pending)) {
            return $statuses;
        }

        $settled = Utils::settle($pending)->wait();

        foreach ($settled as $nodeId => $result) {
            $nodeId = (int) $nodeId;

            if (($result['state'] ?? null) === 'fulfilled') {
                /** @var ResponseInterface $response */
                $response = $result['value'];
                $status = $this->parseSystemResponse($nodeId, $response);
            } else {
                $status = $this->offlineStatus($nodeId);
            }

            $statuses[$nodeId] = $status;
            $this->storeStatus($nodeId, $status);
        }

        return $statuses;
    }

    /**
     * Parse the Wings system response into the minimal data needed by the overview.
     */
    private function parseSystemResponse(int $nodeId, ResponseInterface $response): array
    {
        $statusCode = $response->getStatusCode();
        $online = $statusCode >= 200 && $statusCode < 300;

        $payload = json_decode((string) $response->getBody(), true);
        $payload = is_array($payload) ? $payload : [];
        $system = isset($payload['system']) && is_array($payload['system']) ? $payload['system'] : [];

        $threads = (int) (($system['cpu_threads'] ?? 0) ?: ($system['cpus'] ?? 0));
        $version = isset($payload['version']) && is_string($payload['version']) ? $payload['version'] : null;

        if ($online && $threads > 0) {
            $this->storeCapacity($nodeId, $threads);
        }

        if (!$online) {
            return $this->offlineStatus($nodeId);
        }

        return [
            'online' => true,
            'cpu_threads' => $threads > 0 ? $threads : $this->cachedCapacity($nodeId),
            'version' => $version,
        ];
    }

    /**
     * Build an offline node status, retaining the last known CPU thread count if available.
     */
    private function offlineStatus(int $nodeId): array
    {
        return [
            'online' => false,
            'cpu_threads' => $this->cachedCapacity($nodeId),
            'version' => null,
        ];
    }

    private function statusCacheKey(int $nodeId): string
    {
        return 'aeth:admin:node-status:' . $nodeId;
    }

    private function capacityCacheKey(int $nodeId): string
    {
        return 'aeth:admin:node-capacity:' . $nodeId;
    }

    private function cachedStatus(int $nodeId): ?array
    {
        try {
            $status = Cache::get($this->statusCacheKey($nodeId));

            return is_array($status) ? $status : null;
        } catch (Throwable $exception) {
            return null;
        }
    }

    private function storeStatus(int $nodeId, array $status): void
    {
        try {
            Cache::put($this->statusCacheKey($nodeId), $status, Carbon::now()->addSeconds(self::STATUS_CACHE_SECONDS));
        } catch (Throwable $exception) {
            // Caching failures should not prevent the overview from rendering.
        }
    }

    private function cachedCapacity(int $nodeId): ?int
    {
        try {
            $threads = Cache::get($this->capacityCacheKey($nodeId));

            return is_numeric($threads) && (int) $threads > 0 ? (int) $threads : null;
        } catch (Throwable $exception) {
            return null;
        }
    }

    private function storeCapacity(int $nodeId, int $threads): void
    {
        try {
            Cache::put(
                $this->capacityCacheKey($nodeId),
                $threads,
                Carbon::now()->addDays(self::CAPACITY_CACHE_DAYS)
            );
        } catch (Throwable $exception) {
            // Caching failures should not prevent the overview from rendering.
        }
    }
}
