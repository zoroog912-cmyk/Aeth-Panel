<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Panel Theme Presets
    |--------------------------------------------------------------------------
    |
    | These values can be overridden from the Admin -> Settings -> Theme page.
    | "enabled" contains the two presets users may switch between, and
    | "default" is the preset used by guests and users without a selection.
    |
    */

    'enabled' => env('AETH_THEME_ENABLED', 'light,dark'),

    'default' => env('AETH_THEME_DEFAULT', 'light'),
];
