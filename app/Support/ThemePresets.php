<?php

namespace Pterodactyl\Support;

class ThemePresets
{
    /**
     * All available theme presets. The first two entries are used as the
     * default selection until an administrator chooses another pair.
     */
    public const PRESETS = [
        'light' => [
            'name' => 'White',
            'description' => 'Bright, clean workspace',
            'mode' => 'light',
            'icon' => 'sun',
            'admin_icon' => 'fa-sun-o',
            'swatches' => ['#f2f7ff', '#ffffff', '#2563eb'],
            'theme_color' => '#f2f7ff',
        ],
        'dark' => [
            'name' => 'Dark',
            'description' => 'Deep navy, easy on the eyes',
            'mode' => 'dark',
            'icon' => 'moon',
            'admin_icon' => 'fa-moon-o',
            'swatches' => ['#050c18', '#0c2446', '#3b82f6'],
            'theme_color' => '#050c18',
        ],
        'purple' => [
            'name' => 'Purple',
            'description' => 'Royal violet accents',
            'mode' => 'light',
            'icon' => 'gem',
            'admin_icon' => 'fa-diamond',
            'swatches' => ['#f9f2ff', '#ffffff', '#942ae6'],
            'theme_color' => '#f9f2ff',
        ],
        'yellow' => [
            'name' => 'Yellow',
            'description' => 'Warm gold and amber',
            'mode' => 'light',
            'icon' => 'bolt',
            'admin_icon' => 'fa-bolt',
            'swatches' => ['#fefbf3', '#ffffff', '#b08719'],
            'theme_color' => '#fefbf3',
        ],
        'emerald' => [
            'name' => 'Emerald',
            'description' => 'Fresh forest greens',
            'mode' => 'light',
            'icon' => 'leaf',
            'admin_icon' => 'fa-leaf',
            'swatches' => ['#f3fefa', '#ffffff', '#18b27e'],
            'theme_color' => '#f3fefa',
        ],
        'rose' => [
            'name' => 'Rose',
            'description' => 'Soft blush and berry',
            'mode' => 'light',
            'icon' => 'heart',
            'admin_icon' => 'fa-heart-o',
            'swatches' => ['#fef3f7', '#ffffff', '#e32d70'],
            'theme_color' => '#fef3f7',
        ],
        'ocean' => [
            'name' => 'Ocean',
            'description' => 'Cool aqua and teal',
            'mode' => 'light',
            'icon' => 'tint',
            'admin_icon' => 'fa-tint',
            'swatches' => ['#f2fdff', '#ffffff', '#159ab4'],
            'theme_color' => '#f2fdff',
        ],
        'crimson' => [
            'name' => 'Crimson',
            'description' => 'Deep wine and ruby',
            'mode' => 'dark',
            'icon' => 'fire',
            'admin_icon' => 'fa-fire',
            'swatches' => ['#180508', '#450d17', '#e62a3d'],
            'theme_color' => '#180508',
        ],
        'midnight' => [
            'name' => 'Midnight',
            'description' => 'Starry indigo night',
            'mode' => 'dark',
            'icon' => 'star',
            'admin_icon' => 'fa-star-o',
            'swatches' => ['#0c0518', '#1f0d45', '#742ae6'],
            'theme_color' => '#0c0518',
        ],
        'graphite' => [
            'name' => 'Graphite',
            'description' => 'Sleek monochrome dark',
            'mode' => 'dark',
            'icon' => 'circle',
            'admin_icon' => 'fa-circle-o',
            'swatches' => ['#0c0f11', '#232a2f', '#72879e'],
            'theme_color' => '#0c0f11',
        ],
    ];

    /**
     * Return all valid preset identifiers.
     */
    public static function ids(): array
    {
        return array_keys(self::PRESETS);
    }

    /**
     * Determine whether the given identifier is a valid preset.
     */
    public static function isValid(mixed $id): bool
    {
        return is_string($id) && array_key_exists($id, self::PRESETS);
    }

    /**
     * Return metadata for a single preset.
     */
    public static function metadata(string $id): ?array
    {
        return self::PRESETS[$id] ?? null;
    }

    /**
     * Return the two themes enabled by the administrator, preserving the
     * configured order and falling back to the default pair.
     */
    public static function enabled(): array
    {
        $list = self::parseList(config('theme.enabled', 'light,dark'));

        if (count($list) < 2) {
            $fallbacks = array_unique(array_merge($list, ['light', 'dark'], self::ids()));
            foreach ($fallbacks as $fallback) {
                if (!in_array($fallback, $list, true)) {
                    $list[] = $fallback;
                }
                if (count($list) >= 2) {
                    break;
                }
            }
        }

        return array_slice($list, 0, 2);
    }

    /**
     * Return the default theme, guaranteed to be one of the enabled themes.
     */
    public static function default(): string
    {
        $enabled = self::enabled();
        $default = config('theme.default', 'light');
        $default = is_string($default) ? strtolower(trim($default)) : '';

        return in_array($default, $enabled, true) ? $default : $enabled[0];
    }

    /**
     * Return full metadata for the enabled themes, including their identifiers.
     */
    public static function available(): array
    {
        return array_map(
            fn (string $id) => array_merge(['id' => $id], self::PRESETS[$id]),
            self::enabled()
        );
    }

    /**
     * Return metadata for the enabled themes in the camelCase shape consumed
     * by the React panel and the AdminLTE layout scripts.
     */
    public static function browserMetadata(): array
    {
        return array_map(function (string $id) {
            $preset = self::PRESETS[$id];

            return [
                'id' => $id,
                'name' => $preset['name'],
                'description' => $preset['description'],
                'mode' => $preset['mode'],
                'icon' => $preset['icon'],
                'adminIcon' => $preset['admin_icon'],
                'swatches' => $preset['swatches'],
                'themeColor' => $preset['theme_color'],
            ];
        }, self::enabled());
    }

    /**
     * Resolve a user or guest theme to an enabled preset, falling back to the
     * administrator configured default when needed.
     */
    public static function resolve(mixed $theme): string
    {
        $id = is_string($theme) ? strtolower(trim($theme)) : '';

        return in_array($id, self::enabled(), true) ? $id : self::default();
    }

    /**
     * Normalize a stored or submitted theme list into valid, unique identifiers.
     */
    public static function parseList(mixed $raw): array
    {
        if (is_array($raw)) {
            $items = $raw;
        } elseif (is_string($raw)) {
            $trimmed = trim($raw);
            if ($trimmed === '') {
                return [];
            }

            $decoded = json_decode($trimmed, true);
            $items = is_array($decoded) ? $decoded : explode(',', $trimmed);
        } else {
            return [];
        }

        $result = [];
        foreach ($items as $item) {
            if (!is_string($item)) {
                continue;
            }

            $id = strtolower(trim($item));
            if (self::isValid($id) && !in_array($id, $result, true)) {
                $result[] = $id;
            }
        }

        return $result;
    }
}
