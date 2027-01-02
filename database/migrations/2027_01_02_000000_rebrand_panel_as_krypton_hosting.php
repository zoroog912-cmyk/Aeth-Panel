<?php

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * Update stored legacy defaults so existing installations adopt the new
     * Krypton Hosting branding while preserving custom administrator values.
     */
    public function up(): void
    {
        if (!Schema::hasTable('settings')) {
            return;
        }

        $legacyNames = ['', 'pterodactyl', 'pterodactyl panel', 'aethcloud', 'aethcloud panel', 'aeth cloud'];
        $rows = DB::table('settings')
            ->whereIn('key', [
                'settings::app:name',
                'settings::mail:from:name',
                'settings::profile:logo_url',
                'settings::profile:favicon_url',
                'settings::profile:og_image_url',
            ])
            ->get();

        foreach ($rows as $row) {
            $value = trim((string) $row->value);

            if (in_array($row->key, ['settings::app:name', 'settings::mail:from:name'], true)) {
                if (in_array(strtolower($value), $legacyNames, true)) {
                    DB::table('settings')
                        ->where('key', $row->key)
                        ->update(['value' => 'Krypton Hosting']);
                }

                continue;
            }

            // Empty asset settings mean "use the default", so remove blank
            // overrides and the old AethCloud banner path while preserving
            // any custom uploaded branding files.
            if ($value === '' || ($row->key === 'settings::profile:og_image_url' && strtolower($value) === '/og-aethcloud.png')) {
                DB::table('settings')->where('key', $row->key)->delete();
            }
        }
    }

    /**
     * This rebrand is intentionally irreversible.
     */
    public function down(): void
    {
        //
    }
};
