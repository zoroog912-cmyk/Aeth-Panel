<?php

namespace Pterodactyl\Console\Commands\Server;

use Illuminate\Console\Command;
use Pterodactyl\Models\Server;
use Illuminate\Support\Facades\Log;
use Pterodactyl\Services\Servers\SuspensionService;

class SuspendExpiredServersCommand extends Command
{
    protected $signature = 'p:server:suspend-expired';

    protected $description = 'Suspend all servers whose expiry date has passed.';

    public function __construct(private SuspensionService $suspensionService)
    {
        parent::__construct();
    }

    public function handle(): int
    {
        $count = 0;

        Server::query()
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->where(function ($query) {
                $query->whereNull('status')
                    ->orWhere('status', '!=', Server::STATUS_SUSPENDED);
            })
            ->chunkById(50, function ($servers) use (&$count) {
                foreach ($servers as $server) {
                    // Servers currently being transferred cannot be suspended until the transfer finishes.
                    if (!is_null($server->transfer)) {
                        continue;
                    }

                    try {
                        $this->suspensionService->toggle($server, SuspensionService::ACTION_SUSPEND);

                        $count++;
                        $this->info("Suspended expired server #{$server->id} ({$server->name}).");
                    } catch (\Throwable $exception) {
                        Log::error($exception, [
                            'server_id' => $server->id,
                            'message' => 'Failed to suspend expired server.',
                        ]);

                        $this->error("Failed to suspend expired server #{$server->id} ({$server->name}): {$exception->getMessage()}");
                    }
                }
            });

        $this->info("Suspended {$count} expired server(s).");

        return self::SUCCESS;
    }
}
