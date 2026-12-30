<?php

namespace Pterodactyl\Http\Requests\Admin\Settings;

use Pterodactyl\Http\Requests\Admin\AdminFormRequest;

class ProfileSettingsFormRequest extends AdminFormRequest
{
    /**
     * Return all the rules to apply to this request's data.
     */
    public function rules(): array
    {
        return [
            'app:name' => 'required|string|max:191',
            'profile:tagline' => 'nullable|string|max:191',
            'profile:description' => 'nullable|string|max:1000',
            'profile:logo_url' => ['nullable', 'string', 'max:500', 'regex:#^(https?://|/)#i'],
            'profile:favicon_url' => ['nullable', 'string', 'max:500', 'regex:#^(https?://|/)#i'],
            'profile:og_image_url' => ['nullable', 'string', 'max:500', 'regex:#^(https?://|/)#i'],
        ];
    }

    public function attributes(): array
    {
        return [
            'app:name' => 'Panel Name',
            'profile:tagline' => 'Tagline',
            'profile:description' => 'Panel Description',
            'profile:logo_url' => 'Logo URL',
            'profile:favicon_url' => 'Favicon URL',
            'profile:og_image_url' => 'Discord Preview Banner URL',
        ];
    }
}
