<!DOCTYPE html>
@php
    $appName = trim((string) config('app.name'));
    if (!$appName || in_array(strtolower($appName), ['pterodactyl', 'pterodactyl panel', 'aethcloud', 'aethcloud panel', 'aeth cloud'], true)) {
        $appName = 'Krypton Hosting';
    }
    $siteName = $appName;
    $profileTagline = trim((string) config('profile.tagline', 'Game Server Hosting Panel'));
    $siteTitle = $profileTagline !== '' ? $appName . ' - ' . $profileTagline : $appName;
    $siteDescription = trim((string) config('profile.description'))
        ?: 'Deploy, monitor, and manage game servers from one clean, fast control panel. Live console, backups, databases, and real-time status.';
    $customFavicon = trim((string) config('profile.favicon_url'));
    $siteUrl = rtrim(config('app.url') ?: url('/'), '/');
    $defaultOgImage = trim((string) config('profile.default_og_image_url', '/og-krypton-hosting.png')) ?: '/og-krypton-hosting.png';
    $customOgImage = trim((string) config('profile.og_image_url'));
    $hasCustomOgImage = $customOgImage !== '' && $customOgImage !== $defaultOgImage;
    $siteImagePath = $hasCustomOgImage ? $customOgImage : $defaultOgImage;
    $siteImage = preg_match('#^https?://#i', $siteImagePath)
        ? $siteImagePath
        : $siteUrl . '/' . ltrim($siteImagePath, '/');
    $themePresets = \Pterodactyl\Support\ThemePresets::browserMetadata();
    $defaultTheme = \Pterodactyl\Support\ThemePresets::default();
    $userTheme = \Pterodactyl\Support\ThemePresets::resolve(Auth::check() ? Auth::user()->theme : null);
    $currentTheme = collect($themePresets)->firstWhere('id', $userTheme)
        ?? ($themePresets[0] ?? ['id' => 'light', 'mode' => 'light', 'themeColor' => '#f2f7ff']);
    $themeColor = $currentTheme['themeColor'] ?? '#f2f7ff';
    $assetVersion = static fn (string $file): string => (string) (@filemtime(public_path($file)) ?: '1');
@endphp
<html lang="en" data-theme="{{ $userTheme }}">
    <head>
        <title>{{ $siteTitle }}</title>

        @section('meta')
            <meta charset="utf-8">
            <meta http-equiv="X-UA-Compatible" content="IE=edge">
            <meta content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" name="viewport">
            <meta name="csrf-token" content="{{ csrf_token() }}">
            <meta name="robots" content="noindex">
            <meta name="description" content="{{ $siteDescription }}">
            <link rel="canonical" href="{{ $siteUrl }}">
            <meta property="og:type" content="website">
            <meta property="og:site_name" content="{{ $siteName }}">
            <meta property="og:title" content="{{ $siteTitle }}">
            <meta property="og:description" content="{{ $siteDescription }}">
            <meta property="og:url" content="{{ $siteUrl }}">
            <meta property="og:image" content="{{ $siteImage }}">
            @unless($hasCustomOgImage)
                <meta property="og:image:type" content="image/png">
                <meta property="og:image:width" content="1200">
                <meta property="og:image:height" content="630">
            @endunless
            <meta property="og:image:alt" content="{{ $siteTitle }}">
            <meta name="twitter:card" content="summary_large_image">
            <meta name="twitter:title" content="{{ $siteTitle }}">
            <meta name="twitter:description" content="{{ $siteDescription }}">
            <meta name="twitter:image" content="{{ $siteImage }}">
            <meta name="twitter:image:alt" content="{{ $siteTitle }}">
            @if($customFavicon)
                <link rel="icon" href="{{ $customFavicon }}">
                <link rel="shortcut icon" href="{{ $customFavicon }}">
            @else
                <link rel="apple-touch-icon" sizes="180x180" href="/favicons/apple-touch-icon.png">
                <link rel="icon" type="image/png" href="/favicons/favicon-32x32.png" sizes="32x32">
                <link rel="icon" type="image/png" href="/favicons/favicon-16x16.png" sizes="16x16">
                <link rel="manifest" href="/favicons/manifest.json">
                <link rel="mask-icon" href="/favicons/safari-pinned-tab.svg" color="#ec8dec">
                <link rel="shortcut icon" href="/favicons/favicon.ico">
                <meta name="msapplication-config" content="/favicons/browserconfig.xml">
            @endif
            <meta name="theme-color" content="{{ $themeColor }}">
        @show

        <link rel="stylesheet" href="/css/aeth-theme.css?v={{ $assetVersion('css/aeth-theme.css') }}">
        <link rel="stylesheet" href="/css/aeth-themes.css?v={{ $assetVersion('css/aeth-themes.css') }}">
        <link rel="stylesheet" href="/css/aeth-3d.css?v={{ $assetVersion('css/aeth-3d.css') }}">

        <script>
            (function () {
                var themes = @json($themePresets);
                var defaultTheme = @json($defaultTheme);
                var resolveTheme = function (value) {
                    for (var i = 0; i < themes.length; i++) {
                        if (themes[i].id === value) {
                            return themes[i];
                        }
                    }
                    return null;
                };
                var theme = resolveTheme(@json(Auth::check() ? $userTheme : null));
                if (!theme) {
                    try {
                        theme = resolveTheme(localStorage.getItem('aeth-theme'));
                    } catch (e) {}
                }
                if (!theme) {
                    theme = resolveTheme(defaultTheme) || themes[0];
                }
                if (!theme) {
                    return;
                }
                document.documentElement.setAttribute('data-theme', theme.id);
                document.documentElement.style.colorScheme = theme.mode;
                var meta = document.querySelector('meta[name="theme-color"]');
                if (meta && theme.themeColor) {
                    meta.setAttribute('content', theme.themeColor);
                }
                try {
                    localStorage.setItem('aeth-theme', theme.id);
                } catch (e) {}
            })();
        </script>

        @section('user-data')
            @if(!is_null(Auth::user()))
                <script>
                    window.PterodactylUser = {!! json_encode(Auth::user()->toVueObject()) !!};
                </script>
            @endif
            @if(!empty($siteConfiguration))
                <script>
                    window.SiteConfiguration = {!! json_encode($siteConfiguration) !!};
                </script>
            @endif
        @show

        @yield('assets')

        @include('layouts.scripts')
    </head>
    <body class="{{ $css['body'] ?? 'bg-neutral-50' }}">
        @section('content')
            @yield('above-container')
            @yield('container')
            @yield('below-container')
        @show
        @section('scripts')
            {!! $asset->js('main.js') !!}
        @show
    </body>
</html>
