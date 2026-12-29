<!DOCTYPE html>
<html lang="en" data-theme="{{ Auth::check() && Auth::user()->theme === 'dark' ? 'dark' : 'light' }}">
    <head>
        @php
            $appName = config('app.name');
            if (!$appName || $appName === 'Pterodactyl') {
                $appName = 'AethCloud';
            }
            $siteName = 'AethCloud';
            $siteTitle = 'AethCloud - Game Server Hosting Panel';
            $siteDescription = 'Deploy, monitor, and manage game servers from one clean, fast control panel. Live console, backups, databases, and real-time status.';
            $siteUrl = rtrim(config('app.url') ?: url('/'), '/');
            $siteImage = $siteUrl . '/og-aethcloud.png';
            $userTheme = Auth::check() && Auth::user()->theme === 'dark' ? 'dark' : 'light';
        @endphp
        <title>{{ $appName }}</title>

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
            <meta property="og:image:type" content="image/png">
            <meta property="og:image:width" content="1200">
            <meta property="og:image:height" content="630">
            <meta property="og:image:alt" content="AethCloud - Game Server Hosting Panel">
            <meta name="twitter:card" content="summary_large_image">
            <meta name="twitter:title" content="{{ $siteTitle }}">
            <meta name="twitter:description" content="{{ $siteDescription }}">
            <meta name="twitter:image" content="{{ $siteImage }}">
            <meta name="twitter:image:alt" content="AethCloud - Game Server Hosting Panel">
            <link rel="apple-touch-icon" sizes="180x180" href="/favicons/apple-touch-icon.png">
            <link rel="icon" type="image/png" href="/favicons/favicon-32x32.png" sizes="32x32">
            <link rel="icon" type="image/png" href="/favicons/favicon-16x16.png" sizes="16x16">
            <link rel="manifest" href="/favicons/manifest.json">
            <link rel="mask-icon" href="/favicons/safari-pinned-tab.svg" color="#bc6e3c">
            <link rel="shortcut icon" href="/favicons/favicon.ico">
            <meta name="msapplication-config" content="/favicons/browserconfig.xml">
            <meta name="theme-color" content="{{ $userTheme === 'dark' ? '#050c18' : '#f4f8ff' }}">
        @show

        <link rel="stylesheet" href="/css/aeth-theme.css">

        <script>
            (function () {
                var serverTheme = @json(Auth::check() ? $userTheme : null);
                var theme = serverTheme;
                if (theme !== 'light' && theme !== 'dark') {
                    try {
                        var stored = localStorage.getItem('aeth-theme');
                        theme = stored === 'dark' || stored === 'light' ? stored : 'light';
                    } catch (e) {
                        theme = 'light';
                    }
                }
                document.documentElement.setAttribute('data-theme', theme);
                document.documentElement.style.colorScheme = theme;
                var meta = document.querySelector('meta[name="theme-color"]');
                if (meta) {
                    meta.setAttribute('content', theme === 'dark' ? '#050c18' : '#f4f8ff');
                }
                try {
                    localStorage.setItem('aeth-theme', theme);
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
