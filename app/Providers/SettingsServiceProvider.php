<?php

namespace Pterodactyl\Providers;

use Psr\Log\LoggerInterface as Log;
use Illuminate\Database\QueryException;
use Illuminate\Support\ServiceProvider;
use Illuminate\Contracts\Encryption\Encrypter;
use Illuminate\Contracts\Encryption\DecryptException;
use Illuminate\Contracts\Config\Repository as ConfigRepository;
use Pterodactyl\Contracts\Repository\SettingsRepositoryInterface;

class SettingsServiceProvider extends ServiceProvider
{
    /**
     * An array of configuration keys to override with database values
     * if they exist.
     */
    protected array $keys = [
        'app:name',
        'app:locale',
        'profile:tagline',
        'profile:description',
        'profile:logo_url',
        'profile:favicon_url',
        'profile:og_image_url',
        'theme:enabled',
        'theme:default',
        'recaptcha:enabled',
        'recaptcha:secret_key',
        'recaptcha:website_key',
        'auth:email_otp:enabled',
        'services:google:enabled',
        'services:google:client_id',
        'services:google:client_secret',
        'services:github:enabled',
        'services:github:client_id',
        'services:github:client_secret',
        'services:discord:enabled',
        'services:discord:client_id',
        'services:discord:client_secret',
        'pterodactyl:guzzle:timeout',
        'pterodactyl:guzzle:connect_timeout',
        'pterodactyl:console:count',
        'pterodactyl:console:frequency',
        'pterodactyl:auth:2fa_required',
        'pterodactyl:client_features:allocations:enabled',
        'pterodactyl:client_features:allocations:range_start',
        'pterodactyl:client_features:allocations:range_end',
    ];

    /**
     * Keys specific to the mail driver that are only grabbed from the database
     * when using the SMTP driver.
     */
    protected array $emailKeys = [
        'mail:mailers:smtp:host',
        'mail:mailers:smtp:port',
        'mail:mailers:smtp:encryption',
        'mail:mailers:smtp:username',
        'mail:mailers:smtp:password',
        'mail:from:address',
        'mail:from:name',
    ];

    /**
     * Keys that are encrypted and should be decrypted when set in the
     * configuration array.
     */
    protected static array $encrypted = [
        'mail:mailers:smtp:password',
        'services:google:client_secret',
        'services:github:client_secret',
        'services:discord:client_secret',
    ];

    /**
     * Boot the service provider.
     */
    public function boot(ConfigRepository $config, Encrypter $encrypter, Log $log, SettingsRepositoryInterface $settings): void
    {
        // Only set the email driver settings from the database if we
        // are configured using SMTP as the driver.
        if ($config->get('mail.default') === 'smtp') {
            $this->keys = array_merge($this->keys, $this->emailKeys);
        }

        try {
            $values = $settings->all()->mapWithKeys(function ($setting) {
                return [$setting->key => $setting->value];
            })->toArray();
        } catch (QueryException $exception) {
            $log->notice('A query exception was encountered while trying to load settings from the database: ' . $exception->getMessage());

            return;
        }

        $legacyNames = ['', 'pterodactyl', 'pterodactyl panel', 'aethcloud', 'aethcloud panel', 'aeth cloud'];
        $brandAssetKeys = ['profile:logo_url', 'profile:favicon_url', 'profile:og_image_url'];

        foreach ($this->keys as $key) {
            $configKey = str_replace(':', '.', $key);
            $default = $config->get($configKey);
            $value = array_get($values, 'settings::' . $key, $default);

            if (in_array($key, $brandAssetKeys, true)) {
                $normalized = strtolower(trim((string) $value));
                if ($normalized === '' || ($key === 'profile:og_image_url' && $normalized === '/og-aethcloud.png')) {
                    $value = $default;
                }
            }

            if ($key === 'app:name' && in_array(strtolower(trim((string) $value)), $legacyNames, true)) {
                $configuredName = trim((string) $default);
                $value = in_array(strtolower($configuredName), $legacyNames, true) ? 'Krypton Hosting' : $default;
            }

            if (in_array($key, self::$encrypted)) {
                try {
                    $value = $encrypter->decrypt($value);
                } catch (DecryptException $exception) {
                }
            }

            switch (strtolower($value)) {
                case 'true':
                case '(true)':
                    $value = true;
                    break;
                case 'false':
                case '(false)':
                    $value = false;
                    break;
                case 'empty':
                case '(empty)':
                    $value = '';
                    break;
                case 'null':
                case '(null)':
                    $value = null;
            }

            if ($key === 'mail:from:name' && in_array(strtolower(trim((string) $value)), $legacyNames, true)) {
                $value = $config->get('app.name') ?: 'Krypton Hosting';
            }

            $config->set($configKey, $value);
        }

        if (in_array(strtolower(trim((string) $config->get('mail.from.name'))), $legacyNames, true)) {
            $config->set('mail.from.name', $config->get('app.name') ?: 'Krypton Hosting');
        }
    }

    public static function getEncryptedKeys(): array
    {
        return self::$encrypted;
    }
}
