<?php

namespace Pterodactyl\Http\Requests\Admin\Settings;

use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;
use Pterodactyl\Support\ThemePresets;
use Pterodactyl\Http\Requests\Admin\AdminFormRequest;

class ThemeSettingsFormRequest extends AdminFormRequest
{
    /**
     * Return all the rules to apply to this request's data.
     */
    public function rules(): array
    {
        return [
            'theme:enabled' => ['required', 'array', 'size:2'],
            'theme:enabled.*' => ['required', 'string', 'distinct', Rule::in(ThemePresets::ids())],
            'theme:default' => ['required', 'string', Rule::in(ThemePresets::ids())],
        ];
    }

    /**
     * Ensure the default theme is one of the two enabled themes.
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $enabled = ThemePresets::parseList($this->input('theme:enabled', []));
            $default = (string) $this->input('theme:default');

            if (!in_array($default, $enabled, true)) {
                $validator->errors()->add('theme:default', 'The default theme must be one of the selected themes.');
            }
        });
    }

    public function attributes(): array
    {
        return [
            'theme:enabled' => 'Enabled themes',
            'theme:enabled.*' => 'Enabled theme',
            'theme:default' => 'Default theme',
        ];
    }
}
