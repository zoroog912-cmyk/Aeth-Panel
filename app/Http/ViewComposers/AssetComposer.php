<?php

namespace Pterodactyl\Http\ViewComposers;

use Illuminate\View\View;
use Pterodactyl\Support\ThemePresets;
use Pterodactyl\Support\SocialProviders;
use Pterodactyl\Services\Helpers\AssetHashService;

class AssetComposer
{
    /**
     * AssetComposer constructor.
     */
    public function __construct(private AssetHashService $assetHashService)
    {
    }

    /**
     * Provide access to the asset service in the views.
     */
    public function compose(View $view): void
    {
        $view->with('asset', $this->assetHashService);
        $view->with('siteConfiguration', [
            'name' => config('app.name') ?? 'Pterodactyl',
            'tagline' => (string) config('profile.tagline', ''),
            'logoUrl' => config('profile.logo_url') ?: null,
            'locale' => config('app.locale') ?? 'en',
            'themes' => [
                'enabled' => ThemePresets::browserMetadata(),
                'default' => ThemePresets::default(),
            ],
            'recaptcha' => [
                'enabled' => config('recaptcha.enabled', false),
                'siteKey' => config('recaptcha.website_key') ?? '',
            ],
            'socialProviders' => SocialProviders::browserMetadata(),
            'emailOtp' => [
                'enabled' => filter_var(config('auth.email_otp.enabled', false), FILTER_VALIDATE_BOOLEAN),
            ],
        ]);
    }
}
