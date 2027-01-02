<?php

namespace Pterodactyl\Http\Requests\Admin\Egg;

use Pterodactyl\Http\Requests\Admin\AdminFormRequest;

class EggFormRequest extends AdminFormRequest
{
    public function rules(): array
    {
        $rules = [
            'name' => 'required|string|max:191',
            'description' => 'nullable|string',
            'docker_images' => ['required', 'string', 'regex:/^[\w#\.\/\- ]*\|?~?[\w\.\/\-:@ ]*$/im'],
            'force_outgoing_ip' => 'sometimes|boolean',
            'file_denylist' => 'array',
            'features' => 'sometimes|array',
            'startup' => 'required|string',
            'config_from' => 'sometimes|bail|nullable|numeric',
            'config_stop' => 'required_without:config_from|nullable|string|max:191',
            'config_startup' => 'required_without:config_from|nullable|json',
            'config_logs' => 'required_without:config_from|nullable|json',
            'config_files' => 'required_without:config_from|nullable|json',
        ];

        if ($this->method() === 'POST') {
            $rules['nest_id'] = 'required|numeric|exists:nests,id';
        }

        return $rules;
    }

    public function withValidator($validator)
    {
        $validator->sometimes('config_from', 'exists:eggs,id', function () {
            return (int) $this->input('config_from') !== 0;
        });

        $validator->after(function ($validator) {
            $input = $this->input('docker_images');
            if (!is_string($input)) {
                return;
            }

            $images = [];
            foreach (preg_split('/\r\n|\r|\n/', $input) ?: [] as $line) {
                $line = trim($line);
                if ($line === '') {
                    continue;
                }

                $parts = array_map('trim', explode('|', $line, 2));
                $image = $parts[1] ?? '';
                if ($image === '') {
                    $image = $parts[0];
                }
                if ($image !== '') {
                    $images[] = $image;
                }
            }

            if (count($images) === 0) {
                $validator->errors()->add('docker_images', 'At least one valid Docker image must be provided.');

                return;
            }

            foreach ($images as $image) {
                if (mb_strlen($image) > 191 || !preg_match('/^[\w#\.\/\- ]*\|?~?[\w\.\/\-:@ ]*$/', $image)) {
                    $preview = mb_strlen($image) > 64 ? mb_substr($image, 0, 64) . '...' : $image;
                    $validator->errors()->add(
                        'docker_images',
                        sprintf('The Docker image "%s" is not valid. Each image must be at most 191 characters and contain only valid Docker image characters.', $preview)
                    );

                    break;
                }
            }
        });
    }

    public function validated($key = null, $default = null): array
    {
        $data = parent::validated();

        return array_merge($data, [
            'force_outgoing_ip' => array_get($data, 'force_outgoing_ip', false),
            'features' => array_get($data, 'features', []),
        ]);
    }
}
