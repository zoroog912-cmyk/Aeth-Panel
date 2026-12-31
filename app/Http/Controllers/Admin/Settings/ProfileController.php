<?php

namespace Pterodactyl\Http\Controllers\Admin\Settings;

use Illuminate\Http\Request;
use Illuminate\View\View;
use Illuminate\Support\Str;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use Prologue\Alerts\AlertsMessageBag;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Validation\ValidationException;
use Pterodactyl\Http\Controllers\Controller;
use Pterodactyl\Contracts\Repository\SettingsRepositoryInterface;
use Pterodactyl\Http\Requests\Admin\Settings\ProfileSettingsFormRequest;

class ProfileController extends Controller
{
    private const TEXT_SETTINGS = [
        'app:name',
        'profile:tagline',
        'profile:description',
    ];

    private const ALLOWED_EXTENSIONS = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'ico'];

    /**
     * ProfileController constructor.
     */
    public function __construct(
        private AlertsMessageBag $alert,
        private Kernel $kernel,
        private SettingsRepositoryInterface $settings,
    ) {
    }

    /**
     * Render the Panel profile settings UI.
     */
    public function index(): View
    {
        return view('admin.settings.profile');
    }

    /**
     * Handle profile settings update.
     *
     * @throws \Pterodactyl\Exceptions\Model\DataValidationException
     * @throws \Pterodactyl\Exceptions\Repository\RecordNotFoundException
     */
    public function update(ProfileSettingsFormRequest $request): RedirectResponse
    {
        foreach (self::TEXT_SETTINGS as $key) {
            $this->settings->set('settings::' . $key, (string) $request->input($key, ''));
        }

        $this->syncUploadedAsset($request, 'logo', 'profile:logo_url', 'logo', 'remove_logo');
        $this->syncUploadedAsset($request, 'favicon', 'profile:favicon_url', 'favicon', 'remove_favicon');
        $this->syncUploadedAsset($request, 'og_image', 'profile:og_image_url', 'banner', 'remove_og_image');

        $this->kernel->call('queue:restart');
        $this->alert->success('Panel profile has been updated successfully.')->flash();

        return redirect()->route('admin.settings.profile');
    }

    /**
     * Replace, remove or leave untouched one uploaded branding image.
     */
    private function syncUploadedAsset(
        Request $request,
        string $field,
        string $settingKey,
        string $prefix,
        string $removeField
    ): void {
        $current = (string) config('profile.' . substr($settingKey, 8));

        if ($request->boolean($removeField)) {
            $this->deleteManagedAsset($current);
            $this->settings->set('settings::' . $settingKey, '');

            return;
        }

        if (!$request->hasFile($field)) {
            return;
        }

        $file = $request->file($field);
        if (!$file || !$file->isValid()) {
            return;
        }

        $extension = strtolower((string) ($file->extension() ?: $file->guessExtension() ?: 'png'));
        if (!in_array($extension, self::ALLOWED_EXTENSIONS, true)) {
            $extension = 'png';
        }

        $filename = $prefix . '-' . Str::lower(Str::random(16)) . '.' . $extension;
        $stored = Storage::disk('local')->putFileAs('branding', $file, $filename);

        if ($stored === false) {
            throw ValidationException::withMessages([
                $field => 'The uploaded image could not be saved. Please check storage permissions and try again.',
            ]);
        }

        $this->deleteManagedAsset($current);
        $this->settings->set('settings::' . $settingKey, '/branding/' . $filename);
    }

    /**
     * Delete a previously uploaded branding image if it is managed by the panel.
     */
    private function deleteManagedAsset(?string $url): void
    {
        if (!$url || !str_starts_with($url, '/branding/')) {
            return;
        }

        $name = basename((string) (parse_url($url, PHP_URL_PATH) ?: ''));

        if ($name === '' || !preg_match('/^[A-Za-z0-9._-]+$/', $name)) {
            return;
        }

        Storage::disk('local')->delete('branding/' . $name);
    }
}
