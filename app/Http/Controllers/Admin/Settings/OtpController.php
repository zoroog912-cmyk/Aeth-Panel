<?php

namespace Pterodactyl\Http\Controllers\Admin\Settings;

use Illuminate\View\View;
use Illuminate\Http\RedirectResponse;
use Prologue\Alerts\AlertsMessageBag;
use Illuminate\Contracts\Console\Kernel;
use Pterodactyl\Support\BrandedMail;
use Pterodactyl\Http\Controllers\Controller;
use Pterodactyl\Contracts\Repository\SettingsRepositoryInterface;
use Pterodactyl\Http\Requests\Admin\Settings\OtpSettingsFormRequest;

class OtpController extends Controller
{
    /**
     * OtpController constructor.
     */
    public function __construct(
        private AlertsMessageBag $alert,
        private Kernel $kernel,
        private SettingsRepositoryInterface $settings,
    ) {
    }

    /**
     * Render the email OTP sign-in settings UI.
     */
    public function index(): View
    {
        return view('admin.settings.otp', [
            'smtpConfigured' => BrandedMail::smtpConfigured(),
            'enabled' => filter_var(config('auth.email_otp.enabled', false), FILTER_VALIDATE_BOOLEAN),
        ]);
    }

    /**
     * Handle email OTP sign-in settings update.
     *
     * @throws \Pterodactyl\Exceptions\Model\DataValidationException
     * @throws \Pterodactyl\Exceptions\Repository\RecordNotFoundException
     */
    public function update(OtpSettingsFormRequest $request): RedirectResponse
    {
        $this->settings->set(
            'settings::auth:email_otp:enabled',
            $request->otpEnabled() ? 'true' : 'false'
        );

        $this->kernel->call('queue:restart');
        $this->alert->success('Email OTP settings have been updated successfully.')->flash();

        return redirect()->route('admin.settings.otp');
    }
}
