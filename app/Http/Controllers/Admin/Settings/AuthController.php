<?php

namespace Pterodactyl\Http\Controllers\Admin\Settings;

use Illuminate\View\View;
use Illuminate\Http\RedirectResponse;
use Prologue\Alerts\AlertsMessageBag;
use Illuminate\Contracts\Console\Kernel;
use Pterodactyl\Support\SocialProviders;
use Pterodactyl\Support\BrandedMail;
use Pterodactyl\Http\Controllers\Controller;
use Illuminate\Contracts\Encryption\Encrypter;
use Pterodactyl\Contracts\Repository\SettingsRepositoryInterface;
use Pterodactyl\Http\Requests\Admin\Settings\AuthSettingsFormRequest;

class AuthController extends Controller
{
    /**
     * AuthController constructor.
     */
    public function __construct(
        private AlertsMessageBag $alert,
        private Encrypter $encrypter,
        private Kernel $kernel,
        private SettingsRepositoryInterface $settings,
    ) {
    }

    /**
     * Render the social authentication settings UI.
     */
    public function index(): View
    {
        return view('admin.settings.auth', [
            'providers' => SocialProviders::adminMetadata(),
            'smtpConfigured' => BrandedMail::smtpConfigured(),
            'emailOtpEnabled' => filter_var(config('auth.email_otp.enabled', false), FILTER_VALIDATE_BOOLEAN),
        ]);
    }

    /**
     * Handle social authentication settings update.
     *
     * @throws \Pterodactyl\Exceptions\Model\DataValidationException
     * @throws \Pterodactyl\Exceptions\Repository\RecordNotFoundException
     */
    public function update(AuthSettingsFormRequest $request): RedirectResponse
    {
        $values = $request->normalize();

        foreach (SocialProviders::ids() as $provider) {
            $enabledKey = "services:$provider:enabled";
            $clientIdKey = "services:$provider:client_id";
            $secretKey = "services:$provider:client_secret";

            $this->settings->set(
                'settings::' . $enabledKey,
                $request->providerEnabled($provider) ? 'true' : 'false'
            );

            $this->settings->set(
                'settings::' . $clientIdKey,
                trim((string) ($values[$clientIdKey] ?? ''))
            );

            if (array_key_exists($secretKey, $values)) {
                $secret = trim((string) $values[$secretKey]);

                if ($secret === '!e') {
                    $secret = '';
                } elseif ($secret !== '') {
                    $secret = $this->encrypter->encrypt($secret);
                }

                $this->settings->set('settings::' . $secretKey, $secret);
            }
        }

        $this->settings->set(
            'settings::auth:email_otp:enabled',
            $request->otpLoginEnabled() ? 'true' : 'false'
        );

        $this->kernel->call('queue:restart');
        $this->alert->success('Social authentication settings have been updated successfully.')->flash();

        return redirect()->route('admin.settings.auth');
    }
}
