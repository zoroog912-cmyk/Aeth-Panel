<?php

namespace Pterodactyl\Services\Eggs;

use Illuminate\Support\Arr;
use Pterodactyl\Models\Egg;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Collection;
use Pterodactyl\Models\EggVariable;
use Pterodactyl\Exceptions\Service\InvalidFileUploadException;

class EggParserService
{
    /**
     * Takes an uploaded file and parses out the egg configuration from within.
     *
     * @throws InvalidFileUploadException
     */
    public function handle(UploadedFile $file): array
    {
        if ($file->getError() !== UPLOAD_ERR_OK || !$file->isFile()) {
            throw new InvalidFileUploadException('The selected file is not valid and cannot be imported.');
        }

        $path = $file->getRealPath();
        $contents = $path !== false ? @file_get_contents($path) : false;
        if ($contents === false || trim($contents) === '') {
            throw new InvalidFileUploadException('The selected file could not be read or is empty.');
        }

        // Normalize files saved with a UTF-16 byte order mark by Windows tools.
        if (str_starts_with($contents, "\xFF\xFE")) {
            $contents = mb_convert_encoding(substr($contents, 2), 'UTF-8', 'UTF-16LE');
        } elseif (str_starts_with($contents, "\xFE\xFF")) {
            $contents = mb_convert_encoding(substr($contents, 2), 'UTF-8', 'UTF-16BE');
        }

        if (!is_string($contents)) {
            throw new InvalidFileUploadException('The selected file could not be read.');
        }

        // Strip a UTF-8 BOM which is commonly added by Windows text editors.
        if (str_starts_with($contents, "\xEF\xBB\xBF")) {
            $contents = substr($contents, 3);
        }

        if (trim($contents) === '') {
            throw new InvalidFileUploadException('The selected file could not be read or is empty.');
        }

        try {
            $parsed = json_decode($contents, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException $exception) {
            throw new InvalidFileUploadException(
                trans('exceptions.nest.importer.json_error', ['error' => $exception->getMessage()]),
                $exception
            );
        }

        if (!is_array($parsed)) {
            throw new InvalidFileUploadException(trans('exceptions.nest.importer.invalid_json_provided'));
        }

        $version = Arr::get($parsed, 'meta.version');
        if (!in_array($version, ['PTDL_v1', 'PTDL_v2'], true)) {
            throw new InvalidFileUploadException(trans('exceptions.nest.importer.invalid_json_provided'));
        }

        $parsed = $version === Egg::EXPORT_VERSION
            ? $parsed
            : $this->convertToV2($parsed);

        return $this->normalize($parsed);
    }

    /**
     * Fills the provided model with the parsed JSON data.
     */
    public function fillFromParsed(Egg $model, array $parsed): Egg
    {
        return $model->forceFill([
            'name' => Arr::get($parsed, 'name'),
            'description' => Arr::get($parsed, 'description'),
            'features' => Arr::get($parsed, 'features'),
            'docker_images' => Arr::get($parsed, 'docker_images'),
            'file_denylist' => Collection::make(Arr::get($parsed, 'file_denylist'))
                ->filter(fn ($value) => !empty($value)),
            'update_url' => Arr::get($parsed, 'meta.update_url'),
            'config_files' => Arr::get($parsed, 'config.files'),
            'config_startup' => Arr::get($parsed, 'config.startup'),
            'config_logs' => Arr::get($parsed, 'config.logs'),
            'config_stop' => Arr::get($parsed, 'config.stop'),
            'startup' => Arr::get($parsed, 'startup'),
            'script_install' => Arr::get($parsed, 'scripts.installation.script'),
            'script_entry' => Arr::get($parsed, 'scripts.installation.entrypoint'),
            'script_container' => Arr::get($parsed, 'scripts.installation.container'),
        ]);
    }

    /**
     * Converts a PTDL_V1 egg into the expected PTDL_V2 egg format. This just handles
     * the "docker_images" field potentially not being present, and not being in the
     * expected "key => value" format.
     */
    protected function convertToV2(array $parsed): array
    {
        if (Arr::get($parsed, 'meta.version') === Egg::EXPORT_VERSION) {
            return $parsed;
        }

        // Maintain backwards compatability for eggs that are still using the old single image
        // string format. New eggs can provide an array of Docker images that can be used.
        $images = $parsed['images'] ?? null;
        if (is_string($images)) {
            $images = [$images];
        }
        if (!is_array($images) || empty($images)) {
            $image = $parsed['image'] ?? null;
            $images = is_scalar($image) && trim((string) $image) !== '' ? [$image] : [];
        }

        unset($parsed['images'], $parsed['image']);

        $parsed['docker_images'] = [];
        foreach ($images as $image) {
            if (!is_scalar($image)) {
                continue;
            }

            $image = trim((string) $image);
            if ($image !== '') {
                $parsed['docker_images'][$image] = $image;
            }
        }

        $variables = $parsed['variables'] ?? [];
        if (is_array($variables)) {
            $parsed['variables'] = array_map(function ($value) {
                return is_array($value) ? array_merge($value, ['field_type' => 'text']) : $value;
            }, $variables);
        }

        return $parsed;
    }

    /**
     * Normalizes imported egg fields so common third-party exports do not fail model
     * validation or cause SQL errors when the egg is saved.
     *
     * @throws InvalidFileUploadException
     */
    protected function normalize(array $parsed): array
    {
        $author = is_string($parsed['author'] ?? null) ? trim($parsed['author']) : '';
        if ($author === '' || mb_strlen($author) > 255 || !filter_var($author, FILTER_VALIDATE_EMAIL)) {
            $serviceAuthor = trim((string) config('pterodactyl.service.author', ''));
            $author = $serviceAuthor !== '' && filter_var($serviceAuthor, FILTER_VALIDATE_EMAIL)
                ? $serviceAuthor
                : 'unknown@unknown.com';
        }
        $parsed['author'] = $author;

        $name = is_scalar($parsed['name'] ?? null) ? trim((string) $parsed['name']) : '';
        if ($name === '') {
            throw new InvalidFileUploadException('The egg file does not contain a name.');
        }
        if (mb_strlen($name) > 191) {
            $name = mb_substr($name, 0, 191);
        }
        $parsed['name'] = $name;

        $description = $parsed['description'] ?? null;
        $parsed['description'] = is_scalar($description) ? (string) $description : null;

        $parsed['features'] = $this->normalizeStringList($parsed['features'] ?? null);
        $parsed['file_denylist'] = $this->normalizeStringList($parsed['file_denylist'] ?? null) ?? [];

        $images = $parsed['docker_images'] ?? null;
        if (!is_array($images) || empty($images)) {
            $images = $parsed['images'] ?? ($parsed['image'] ?? null);
            if (is_string($images)) {
                $images = [$images];
            }
        }
        if (!is_array($images)) {
            $images = [];
        }

        $dockerImages = [];
        foreach ($images as $key => $image) {
            if (!is_scalar($image)) {
                continue;
            }

            $image = trim((string) $image);
            if ($image === '') {
                continue;
            }

            $label = is_string($key) && trim($key) !== '' ? trim($key) : $image;
            $dockerImages[$label] = $image;
        }

        if (empty($dockerImages)) {
            throw new InvalidFileUploadException('The egg file does not define any Docker images.');
        }

        foreach ($dockerImages as $image) {
            if (mb_strlen($image) > 191 || !preg_match('/^[\w#\.\/\- ]*\|?~?[\w\.\/\-:@ ]*$/', $image)) {
                throw new InvalidFileUploadException(sprintf('The egg file contains an invalid Docker image: %s', $image));
            }
        }
        $parsed['docker_images'] = $dockerImages;

        $startup = $parsed['startup'] ?? null;
        if (!is_scalar($startup) || trim((string) $startup) === '') {
            throw new InvalidFileUploadException('The egg file does not contain a startup command.');
        }
        $parsed['startup'] = (string) $startup;

        $meta = is_array($parsed['meta'] ?? null) ? $parsed['meta'] : [];
        $updateUrl = $meta['update_url'] ?? null;
        $meta['update_url'] = is_scalar($updateUrl) && trim((string) $updateUrl) !== ''
            ? (string) $updateUrl
            : null;
        $parsed['meta'] = $meta;

        $config = is_array($parsed['config'] ?? null) ? $parsed['config'] : [];
        foreach (['files', 'startup', 'logs'] as $field) {
            $value = $config[$field] ?? null;
            if (is_array($value)) {
                $encoded = json_encode($value, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
                $config[$field] = $encoded === false ? '{}' : $encoded;
                continue;
            }

            if ($value === null || !is_scalar($value) || trim((string) $value) === '') {
                $config[$field] = '{}';
                continue;
            }

            $value = (string) $value;
            json_decode($value);
            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new InvalidFileUploadException(sprintf('The egg field "config.%s" does not contain valid JSON.', $field));
            }
            $config[$field] = $value;
        }

        $stop = $config['stop'] ?? null;
        if (!is_scalar($stop) || trim((string) $stop) === '') {
            $stop = '^C';
        }
        $stop = (string) $stop;
        if (mb_strlen($stop) > 191) {
            $stop = mb_substr($stop, 0, 191);
        }
        $config['stop'] = $stop;
        $parsed['config'] = $config;

        $scripts = is_array($parsed['scripts'] ?? null) ? $parsed['scripts'] : [];
        $installation = is_array($scripts['installation'] ?? null) ? $scripts['installation'] : [];

        $installScript = $installation['script'] ?? null;
        $installScript = is_scalar($installScript) ? (string) $installScript : null;

        $entrypoint = $installation['entrypoint'] ?? null;
        $entrypoint = is_scalar($entrypoint) && trim((string) $entrypoint) !== ''
            ? mb_substr(trim((string) $entrypoint), 0, 255)
            : 'ash';

        $container = $installation['container'] ?? null;
        $container = is_scalar($container) && trim((string) $container) !== ''
            ? mb_substr(trim((string) $container), 0, 255)
            : 'alpine:3.4';

        $scripts['installation'] = array_merge($installation, [
            'script' => $installScript,
            'entrypoint' => $entrypoint,
            'container' => $container,
        ]);
        $parsed['scripts'] = $scripts;

        $variables = $parsed['variables'] ?? [];
        if (!is_array($variables)) {
            $variables = [];
        }

        $normalizedVariables = [];
        $seenEnvironmentVariables = [];
        $variableNumber = 0;
        foreach ($variables as $variable) {
            $variableNumber++;
            if (!is_array($variable)) {
                throw new InvalidFileUploadException(sprintf('Egg variable #%d is not a valid object.', $variableNumber));
            }

            $variableName = is_scalar($variable['name'] ?? null) ? trim((string) $variable['name']) : '';
            if ($variableName === '') {
                throw new InvalidFileUploadException(sprintf('Egg variable #%d is missing a name.', $variableNumber));
            }
            if (mb_strlen($variableName) > 191) {
                $variableName = mb_substr($variableName, 0, 191);
            }

            $envVariable = is_scalar($variable['env_variable'] ?? null) ? trim((string) $variable['env_variable']) : '';
            if (!preg_match('/^[\w]{1,191}$/', $envVariable)) {
                throw new InvalidFileUploadException(sprintf('Egg variable "%s" has an invalid environment variable name.', $variableName));
            }
            if (in_array(strtoupper($envVariable), explode(',', EggVariable::RESERVED_ENV_NAMES), true)) {
                throw new InvalidFileUploadException(sprintf('Egg variable "%s" uses the reserved environment variable name "%s".', $variableName, $envVariable));
            }
            if (isset($seenEnvironmentVariables[strtoupper($envVariable)])) {
                throw new InvalidFileUploadException(sprintf('The egg file defines the environment variable "%s" more than once.', $envVariable));
            }
            $seenEnvironmentVariables[strtoupper($envVariable)] = true;

            $description = $variable['description'] ?? '';
            $description = is_scalar($description) ? (string) $description : '';

            $defaultValue = $variable['default_value'] ?? '';
            if (is_bool($defaultValue)) {
                $defaultValue = $defaultValue ? '1' : '0';
            } elseif (!is_scalar($defaultValue)) {
                $defaultValue = '';
            } else {
                $defaultValue = (string) $defaultValue;
            }

            $rules = $variable['rules'] ?? null;
            $rules = is_scalar($rules) && trim((string) $rules) !== ''
                ? trim((string) $rules)
                : 'nullable|string';

            $normalizedVariables[] = [
                'name' => $variableName,
                'description' => $description,
                'env_variable' => $envVariable,
                'default_value' => $defaultValue,
                'user_viewable' => $this->toBoolean($variable['user_viewable'] ?? false),
                'user_editable' => $this->toBoolean($variable['user_editable'] ?? false),
                'rules' => $rules,
            ];
        }

        $parsed['variables'] = $normalizedVariables;

        return $parsed;
    }

    /**
     * Normalizes a list of string values, returning null when no list was provided.
     */
    protected function normalizeStringList(mixed $value): ?array
    {
        if ($value === null) {
            return null;
        }

        if (is_string($value)) {
            $value = [$value];
        }

        if (!is_array($value)) {
            return null;
        }

        $items = [];
        foreach ($value as $item) {
            if (!is_scalar($item)) {
                continue;
            }

            $item = trim((string) $item);
            if ($item !== '') {
                $items[] = $item;
            }
        }

        return array_values(array_unique($items));
    }

    /**
     * Converts common truthy representation values into booleans.
     */
    protected function toBoolean(mixed $value): bool
    {
        if (is_bool($value)) {
            return $value;
        }

        if (is_string($value)) {
            return filter_var($value, FILTER_VALIDATE_BOOLEAN);
        }

        return (bool) $value;
    }
}
