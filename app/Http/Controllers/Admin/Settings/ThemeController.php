<?php

namespace Pterodactyl\Http\Controllers\Admin\Settings;

use Illuminate\View\View;
use Illuminate\Http\RedirectResponse;
use Prologue\Alerts\AlertsMessageBag;
use Illuminate\Contracts\Console\Kernel;
use Pterodactyl\Support\ThemePresets;
use Pterodactyl\Http\Controllers\Controller;
use Pterodactyl\Contracts\Repository\SettingsRepositoryInterface;
use Pterodactyl\Http\Requests\Admin\Settings\ThemeSettingsFormRequest;

class ThemeController extends Controller
{
    /**
     * ThemeController constructor.
     */
    public function __construct(
        private AlertsMessageBag $alert,
        private Kernel $kernel,
        private SettingsRepositoryInterface $settings,
    ) {
    }

    /**
     * Render the Panel theme settings UI.
     */
    public function index(): View
    {
        return view('admin.settings.theme', [
            'presets' => ThemePresets::PRESETS,
            'enabled' => ThemePresets::enabled(),
            'defaultTheme' => ThemePresets::default(),
        ]);
    }

    /**
     * Handle theme settings update.
     *
     * @throws \Pterodactyl\Exceptions\Model\DataValidationException
     * @throws \Pterodactyl\Exceptions\Repository\RecordNotFoundException
     */
    public function update(ThemeSettingsFormRequest $request): RedirectResponse
    {
        $enabled = ThemePresets::parseList($request->input('theme:enabled', []));
        $default = (string) $request->input('theme:default');

        $this->settings->set('settings::theme:enabled', implode(',', array_slice($enabled, 0, 2)));
        $this->settings->set('settings::theme:default', $default);

        $this->kernel->call('queue:restart');
        $this->alert->success('Theme settings have been updated successfully.')->flash();

        return redirect()->route('admin.settings.theme');
    }
}
