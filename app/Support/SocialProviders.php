<?php

namespace Pterodactyl\Support;

use Pterodactyl\Support\Socialite\DiscordProvider;
use Laravel\Socialite\Two\AbstractProvider;
use Laravel\Socialite\Contracts\Factory as SocialiteFactory;
use Laravel\Socialite\Two\GoogleProvider;
use Laravel\Socialite\Two\GithubProvider;

class SocialProviders
{
    /**
     * Metadata for every social provider supported by the panel.
     */
    public const PROVIDERS = [
        'google' => [
            'name' => 'Google',
            'icon' => 'google',
            'admin_icon' => 'fa-google',
            'color' => '#4285F4',
            'description' => 'Sign in with a Google account.',
            'scopes' => ['openid', 'profile', 'email'],
            'console_url' => 'https://console.cloud.google.com/apis/credentials',
        ],
        'github' => [
            'name' => 'GitHub',
            'icon' => 'github',
            'admin_icon' => 'fa-github',
            'color' => '#24292F',
            'description' => 'Sign in with a GitHub account.',
            'scopes' => ['read:user', 'user:email'],
            'console_url' => 'https://github.com/settings/developers',
        ],
        'discord' => [
            'name' => 'Discord',
            'icon' => 'discord',
            'admin_icon' => 'fa-comments',
            'color' => '#5865F2',
            'description' => 'Sign in with a Discord account.',
            'scopes' => ['identify', 'email'],
            'console_url' => 'https://discord.com/developers/applications',
        ],
    ];

    /**
     * Return all supported provider identifiers in display order.
     */
    public static function ids(): array
    {
        return array_keys(self::PROVIDERS);
    }

    public static function isValid(string $provider): bool
    {
        return array_key_exists($provider, self::PROVIDERS);
    }

    /**
     * Get the display name for a provider.
     */
    public static function name(?string $provider): string
    {
        if ($provider === null || !self::isValid($provider)) {
            return 'Social';
        }

        return self::PROVIDERS[$provider]['name'];
    }

    public static function scopes(string $provider): array
    {
        return self::PROVIDERS[$provider]['scopes'] ?? [];
    }

    /**
     * The callback URL that must be registered with each provider.
     */
    public static function redirectUri(string $provider): string
    {
        return url('/auth/' . $provider . '/callback');
    }

    public static function isEnabled(string $provider): bool
    {
        if (!self::isValid($provider)) {
            return false;
        }

        $value = config('services.' . $provider . '.enabled', false);
        if (is_bool($value)) {
            return $value;
        }

        return filter_var($value, FILTER_VALIDATE_BOOLEAN);
    }

    public static function isConfigured(string $provider): bool
    {
        if (!self::isValid($provider)) {
            return false;
        }

        $clientId = trim((string) config('services.' . $provider . '.client_id'));
        $clientSecret = trim((string) config('services.' . $provider . '.client_secret'));

        return $clientId !== '' && $clientSecret !== '';
    }

    public static function isActive(string $provider): bool
    {
        return self::isEnabled($provider) && self::isConfigured($provider);
    }

    /**
     * Get identifiers for providers that are both enabled and configured.
     */
    public static function activeIds(): array
    {
        return array_values(array_filter(self::ids(), fn (string $provider) => self::isActive($provider)));
    }

    /**
     * Build a Socialite provider instance for an active provider.
     */
    public static function driver(string $provider): AbstractProvider
    {
        if (!self::isValid($provider)) {
            throw new \InvalidArgumentException('Unsupported social authentication provider.');
        }

        if (!self::isActive($provider)) {
            throw new \RuntimeException('Social authentication provider is not enabled or configured.');
        }

        $class = match ($provider) {
            'google' => GoogleProvider::class,
            'github' => GithubProvider::class,
            'discord' => DiscordProvider::class,
        };

        $config = array_merge(
            [
                'client_id' => config('services.' . $provider . '.client_id'),
                'client_secret' => config('services.' . $provider . '.client_secret'),
            ],
            (array) config('services.' . $provider, []),
            [
                'redirect' => self::redirectUri($provider),
                'scopes' => self::scopes($provider),
            ]
        );

        /** @var SocialiteFactory $socialite */
        $socialite = app(SocialiteFactory::class);

        return $socialite->buildProvider($class, $config);
    }

    /**
     * Provider metadata exposed to the React authentication screen. Only
     * providers that are active are ever included in the browser payload.
     */
    public static function browserMetadata(): array
    {
        $providers = [];

        foreach (self::activeIds() as $provider) {
            $meta = self::PROVIDERS[$provider];

            $providers[] = [
                'id' => $provider,
                'name' => $meta['name'],
                'icon' => $meta['icon'],
                'color' => $meta['color'],
                'actionLabel' => 'Continue with ' . $meta['name'],
            ];
        }

        return $providers;
    }

    /**
     * Provider metadata and current configuration values for the admin UI.
     */
    public static function adminMetadata(): array
    {
        $providers = [];

        foreach (self::PROVIDERS as $id => $meta) {
            $clientId = trim((string) config('services.' . $id . '.client_id'));
            $clientSecret = trim((string) config('services.' . $id . '.client_secret'));

            $providers[] = array_merge($meta, [
                'id' => $id,
                'enabled' => self::isEnabled($id),
                'configured' => $clientId !== '' && $clientSecret !== '',
                'active' => self::isActive($id),
                'client_id' => $clientId,
                'has_secret' => $clientSecret !== '',
                'redirect_uri' => self::redirectUri($id),
            ]);
        }

        return $providers;
    }
}
