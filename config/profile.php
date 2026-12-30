<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Panel Profile
    |--------------------------------------------------------------------------
    |
    | These values power the panel branding profile and can be overridden from
    | the Admin -> Settings -> Profile page.
    |
    */

    'tagline' => env('AETH_PROFILE_TAGLINE', 'Game Server Hosting Panel'),

    'description' => env(
        'AETH_PROFILE_DESCRIPTION',
        'Deploy, monitor, and manage game servers from one clean, fast control panel. Live console, backups, databases, and real-time status.'
    ),

    'logo_url' => env('AETH_PROFILE_LOGO_URL', ''),

    'favicon_url' => env('AETH_PROFILE_FAVICON_URL', ''),

    'og_image_url' => env('AETH_PROFILE_OG_IMAGE_URL', ''),
];
