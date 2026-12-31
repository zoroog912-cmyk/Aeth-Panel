<?php

namespace Pterodactyl\Extensions\Themes;

class Theme
{
    public function js($path): string
    {
        return sprintf('<script src="%s"></script>' . PHP_EOL, $this->getUrl($path));
    }

    public function css($path): string
    {
        return sprintf('<link media="all" type="text/css" rel="stylesheet" href="%s"/>' . PHP_EOL, $this->getUrl($path));
    }

    protected function getUrl($path): string
    {
        if (str_contains($path, '{cache-version}')) {
            $relative = explode('?', (string) $path, 2)[0];
            $fullPath = public_path('themes/pterodactyl/' . ltrim($relative, '/'));
            $version = is_file($fullPath) ? (string) filemtime($fullPath) : (string) config('app.version', '1');
            $path = str_replace('{cache-version}', $version, (string) $path);
        }

        return '/themes/pterodactyl/' . ltrim((string) $path, '/');
    }
}
