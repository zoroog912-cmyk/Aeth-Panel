<?php

namespace Pterodactyl\Http\Controllers\Base;

use Carbon\Carbon;
use Throwable;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Pterodactyl\Models\Server;
use Pterodactyl\Http\Controllers\Controller;
use Pterodactyl\Repositories\Wings\DaemonServerRepository;
use Symfony\Component\HttpFoundation\Response;

class ServerStatusController extends Controller
{
    public function __construct(private DaemonServerRepository $repository)
    {
    }

    /**
     * Return a limited, public-safe snapshot of a server's live status. This endpoint is
     * intentionally unauthenticated so that status pages can be shared, but it only exposes
     * the server name, default allocation, power state, and uptime.
     */
    public function __invoke(string $uuid): JsonResponse
    {
        /** @var Server|null $server */
        $server = Server::query()
            ->where('uuid', $uuid)
            ->with(['allocation', 'node'])
            ->first();

        if (is_null($server)) {
            return response()->json(['message' => 'Server not found.'], Response::HTTP_NOT_FOUND)
                ->header('Cache-Control', 'no-store, max-age=0');
        }

        $suspended = $server->isSuspended();
        $allocation = $server->allocation;

        $details = ['ok' => false, 'data' => []];
        if (!$suspended) {
            $details = Cache::remember(
                "server-status:{$server->uuid}",
                Carbon::now()->addSeconds(15),
                function () use ($server): array {
                    try {
                        return [
                            'ok' => true,
                            'data' => $this->repository->setServer($server)->getDetails(),
                        ];
                    } catch (Throwable $exception) {
                        // A node can be offline or unreachable. Treat this as an offline
                        // server instead of failing the public status request.
                        return ['ok' => false, 'data' => []];
                    }
                }
            );
        }

        $data = $details['data'] ?? [];
        $state = $suspended
            ? 'suspended'
            : strtolower((string) ($details['ok'] ? ($data['state'] ?? 'offline') : 'offline'));

        if (in_array($state, ['', 'stopped'], true)) {
            $state = 'offline';
        }

        $running = !$suspended && $state === 'running';
        $uptime = in_array($state, ['running', 'starting', 'stopping'], true)
            ? (int) floor(((int) ($data['utilization']['uptime'] ?? 0)) / 1000)
            : 0;

        return response()->json([
            'data' => [
                'uuid' => $server->uuid,
                'identifier' => $server->uuidShort,
                'name' => $server->name,
                'state' => $state,
                'running' => $running,
                'suspended' => $suspended,
                'ip' => $allocation ? ($allocation->alias ?: $allocation->ip) : null,
                'port' => $allocation?->port,
                'uptime' => max(0, $uptime),
                'checked_at' => Carbon::now()->toIso8601String(),
            ],
        ])->header('Cache-Control', 'no-store, max-age=0');
    }
}
