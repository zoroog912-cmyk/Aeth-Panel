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
            'logo' => ['nullable', 'file', 'mimetypes:image/png,image/jpeg,image/webp,image/gif', 'max:2048'],
            'favicon' => ['nullable', 'file', 'mimetypes:image/png,image/jpeg,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon', 'max:1024'],
            'og_image' => ['nullable', 'file', 'mimetypes:image/png,image/jpeg,image/webp,image/gif', 'max:4096'],
            'remove_logo' => ['nullable', 'boolean'],
            'remove_favicon' => ['nullable', 'boolean'],
            'remove_og_image' => ['nullable', 'boolean'],
        ];
    }

    public function attributes(): array
    {
        return [
            'app:name' => 'Panel Name',
            'profile:tagline' => 'Tagline',
            'profile:description' => 'Panel Description',
            'logo' => 'Logo image',
            'favicon' => 'Favicon image',
            'og_image' => 'Discord preview banner',
        ];
    }
}
