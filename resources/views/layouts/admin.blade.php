<!DOCTYPE html>
@php
    $appName = trim((string) config('app.name'));
    if (!$appName || in_array(strtolower($appName), ['pterodactyl', 'pterodactyl panel', 'aethcloud', 'aethcloud panel', 'aeth cloud'], true)) {
        $appName = 'Krypton Hosting';
    }
    $appLogo = trim((string) config('profile.logo_url')) ?: trim((string) config('profile.default_logo_url', '/images/branding/krypton-hosting-logo.png'));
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
        <meta charset="utf-8">
        <meta http-equiv="X-UA-Compatible" content="IE=edge">
        <title>{{ $appName }} - @yield('title')</title>
        <meta content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" name="viewport">
        <meta name="_token" content="{{ csrf_token() }}">
        <meta name="theme-color" content="{{ $themeColor }}">

        <script>
            (function () {
                var theme = @json($currentTheme);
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

        @if(trim((string) config('profile.favicon_url')))
            <link rel="icon" href="{{ trim((string) config('profile.favicon_url')) }}">
            <link rel="shortcut icon" href="{{ trim((string) config('profile.favicon_url')) }}">
        @else
            <link rel="apple-touch-icon" sizes="180x180" href="/favicons/apple-touch-icon.png">
            <link rel="icon" type="image/png" href="/favicons/favicon-32x32.png" sizes="32x32">
            <link rel="icon" type="image/png" href="/favicons/favicon-16x16.png" sizes="16x16">
            <link rel="manifest" href="/favicons/manifest.json">
            <link rel="mask-icon" href="/favicons/safari-pinned-tab.svg" color="#ec8dec">
            <link rel="shortcut icon" href="/favicons/favicon.ico">
            <meta name="msapplication-config" content="/favicons/browserconfig.xml">
        @endif
        <link rel="stylesheet" href="/css/aeth-theme.css?v={{ $assetVersion('css/aeth-theme.css') }}">
        <link rel="stylesheet" href="/css/aeth-themes.css?v={{ $assetVersion('css/aeth-themes.css') }}">

        @include('layouts.scripts')

        @section('scripts')
            {!! Theme::css('vendor/select2/select2.min.css?t={cache-version}') !!}
            {!! Theme::css('vendor/bootstrap/bootstrap.min.css?t={cache-version}') !!}
            {!! Theme::css('vendor/adminlte/admin.min.css?t={cache-version}') !!}
            {!! Theme::css('vendor/adminlte/colors/skin-blue.min.css?t={cache-version}') !!}
            {!! Theme::css('vendor/sweetalert/sweetalert.min.css?t={cache-version}') !!}
            {!! Theme::css('vendor/animate/animate.min.css?t={cache-version}') !!}
            {!! Theme::css('css/pterodactyl.css?t={cache-version}') !!}
            {!! Theme::css('css/aethcloud-admin.css?t={cache-version}') !!}
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/4.7.0/css/font-awesome.min.css">
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/ionicons/2.0.1/css/ionicons.min.css">

            <!--[if lt IE 9]>
            <script src="https://oss.maxcdn.com/html5shiv/3.7.3/html5shiv.min.js"></script>
            <script src="https://oss.maxcdn.com/respond/1.4.2/respond.min.js"></script>
            <![endif]-->
        @show
    </head>
    <body class="hold-transition skin-blue fixed sidebar-mini">
        <div class="wrapper">
            <header class="main-header">
                <a href="{{ route('index') }}" class="logo">
                    @if($appLogo)
                        <img src="{{ $appLogo }}" alt="" class="aeth-admin-logo-image">
                    @endif
                    <span>{{ $appName }}</span>
                </a>
                <nav class="navbar navbar-static-top">
                    <a href="#" class="sidebar-toggle" data-toggle="push-menu" role="button">
                        <span class="sr-only">Toggle navigation</span>
                        <span class="icon-bar"></span>
                        <span class="icon-bar"></span>
                        <span class="icon-bar"></span>
                    </a>
                    <div class="navbar-custom-menu">
                        <ul class="nav navbar-nav">
                            <li class="aeth-theme-menu">
                                <div id="aethThemeToggle" class="aeth-admin-theme-toggle" role="group" aria-label="Color theme">
                                    @foreach($themePresets as $preset)
                                        <button
                                            type="button"
                                            class="aeth-admin-theme-option"
                                            data-theme-option="{{ $preset['id'] }}"
                                            aria-label="{{ $preset['name'] }} theme"
                                            title="{{ $preset['name'] }}"
                                            aria-pressed="{{ $userTheme === $preset['id'] ? 'true' : 'false' }}"
                                        >
                                            <i class="fa {{ $preset['adminIcon'] }}" aria-hidden="true"></i>
                                        </button>
                                    @endforeach
                                </div>
                            </li>
                            <li class="user-menu">
                                <a href="{{ route('account') }}">
                                    <img src="https://www.gravatar.com/avatar/{{ md5(strtolower(Auth::user()->email)) }}?s=160" class="user-image" alt="User Image">
                                    <span class="hidden-xs">{{ Auth::user()->name_first }} {{ Auth::user()->name_last }}</span>
                                </a>
                            </li>
                            <li>
                                <li><a href="{{ route('index') }}" data-toggle="tooltip" data-placement="bottom" title="Exit Admin Control"><i class="fa fa-server"></i></a></li>
                            </li>
                            <li>
                                <li><a href="{{ route('auth.logout') }}" id="logoutButton" data-toggle="tooltip" data-placement="bottom" title="Logout"><i class="fa fa-sign-out"></i></a></li>
                            </li>
                        </ul>
                    </div>
                </nav>
            </header>
            <aside class="main-sidebar">
                <section class="sidebar">
                    <ul class="sidebar-menu">
                        <li class="header">BASIC ADMINISTRATION</li>
                        <li class="{{ Route::currentRouteName() !== 'admin.index' ?: 'active' }}">
                            <a href="{{ route('admin.index') }}">
                                <i class="fa fa-home"></i> <span>Overview</span>
                            </a>
                        </li>
                        <li class="{{ ! starts_with(Route::currentRouteName(), 'admin.settings') ?: 'active' }}">
                            <a href="{{ route('admin.settings')}}">
                                <i class="fa fa-wrench"></i> <span>Settings</span>
                            </a>
                        </li>
                        <li class="{{ ! starts_with(Route::currentRouteName(), 'admin.api') ?: 'active' }}">
                            <a href="{{ route('admin.api.index')}}">
                                <i class="fa fa-gamepad"></i> <span>Application API</span>
                            </a>
                        </li>
                        <li class="header">MANAGEMENT</li>
                        <li class="{{ ! starts_with(Route::currentRouteName(), 'admin.databases') ?: 'active' }}">
                            <a href="{{ route('admin.databases') }}">
                                <i class="fa fa-database"></i> <span>Databases</span>
                            </a>
                        </li>
                        <li class="{{ ! starts_with(Route::currentRouteName(), 'admin.locations') ?: 'active' }}">
                            <a href="{{ route('admin.locations') }}">
                                <i class="fa fa-globe"></i> <span>Locations</span>
                            </a>
                        </li>
                        <li class="{{ ! starts_with(Route::currentRouteName(), 'admin.nodes') ?: 'active' }}">
                            <a href="{{ route('admin.nodes') }}">
                                <i class="fa fa-sitemap"></i> <span>Nodes</span>
                            </a>
                        </li>
                        <li class="{{ ! starts_with(Route::currentRouteName(), 'admin.servers') ?: 'active' }}">
                            <a href="{{ route('admin.servers') }}">
                                <i class="fa fa-server"></i> <span>Servers</span>
                            </a>
                        </li>
                        <li class="{{ ! starts_with(Route::currentRouteName(), 'admin.users') ?: 'active' }}">
                            <a href="{{ route('admin.users') }}">
                                <i class="fa fa-users"></i> <span>Users</span>
                            </a>
                        </li>
                        <li class="header">SERVICE MANAGEMENT</li>
                        <li class="{{ ! starts_with(Route::currentRouteName(), 'admin.mounts') ?: 'active' }}">
                            <a href="{{ route('admin.mounts') }}">
                                <i class="fa fa-magic"></i> <span>Mounts</span>
                            </a>
                        </li>
                        <li class="{{ ! starts_with(Route::currentRouteName(), 'admin.nests') ?: 'active' }}">
                            <a href="{{ route('admin.nests') }}">
                                <i class="fa fa-th-large"></i> <span>Nests</span>
                            </a>
                        </li>
                    </ul>
                </section>
            </aside>
            <div class="content-wrapper">
                <section class="content-header">
                    @yield('content-header')
                </section>
                <section class="content">
                    <div class="row">
                        <div class="col-xs-12">
                            @if (count($errors) > 0)
                                <div class="alert alert-danger">
                                    There was an error validating the data provided.<br><br>
                                    <ul>
                                        @foreach ($errors->all() as $error)
                                            <li>{{ $error }}</li>
                                        @endforeach
                                    </ul>
                                </div>
                            @endif
                            @foreach (Alert::getMessages() as $type => $messages)
                                @foreach ($messages as $message)
                                    <div class="alert alert-{{ $type }} alert-dismissable" role="alert">
                                        {{ $message }}
                                    </div>
                                @endforeach
                            @endforeach
                        </div>
                    </div>
                    @yield('content')
                </section>
            </div>
            <footer class="main-footer">
                <div class="pull-right small text-gray" style="margin-right:10px;margin-top:-7px;">
                    <strong><i class="fa fa-fw {{ $appIsGit ? 'fa-git-square' : 'fa-code-fork' }}"></i></strong> {{ $appVersion }}<br />
                    <strong><i class="fa fa-fw fa-clock-o"></i></strong> {{ round(microtime(true) - LARAVEL_START, 3) }}s
                </div>
                Copyright &copy; 2015 - {{ date('Y') }} {{ $appName }}.
            </footer>
        </div>
        @section('footer-scripts')
            <script src="/js/keyboard.polyfill.js" type="application/javascript"></script>
            <script>keyboardeventKeyPolyfill.polyfill();</script>

            {!! Theme::js('vendor/jquery/jquery.min.js?t={cache-version}') !!}
            {!! Theme::js('vendor/sweetalert/sweetalert.min.js?t={cache-version}') !!}
            {!! Theme::js('vendor/bootstrap/bootstrap.min.js?t={cache-version}') !!}
            {!! Theme::js('vendor/slimscroll/jquery.slimscroll.min.js?t={cache-version}') !!}
            {!! Theme::js('vendor/adminlte/app.min.js?t={cache-version}') !!}
            {!! Theme::js('vendor/bootstrap-notify/bootstrap-notify.min.js?t={cache-version}') !!}
            {!! Theme::js('vendor/select2/select2.full.min.js?t={cache-version}') !!}
            {!! Theme::js('js/admin/functions.js?t={cache-version}') !!}
            <script src="/js/autocomplete.js" type="application/javascript"></script>

            @if(Auth::user()->root_admin)
                <script>
                    $('#logoutButton').on('click', function (event) {
                        event.preventDefault();

                        var that = this;
                        swal({
                            title: 'Do you want to log out?',
                            type: 'warning',
                            showCancelButton: true,
                            confirmButtonColor: '#d9534f',
                            cancelButtonColor: '#d33',
                            confirmButtonText: 'Log out'
                        }, function () {
                             $.ajax({
                                type: 'POST',
                                url: '{{ route('auth.logout') }}',
                                data: {
                                    _token: '{{ csrf_token() }}'
                                },complete: function () {
                                    window.location.href = '{{route('auth.login')}}';
                                }
                        });
                    });
                });
                </script>
            @endif

            <script>
                $(function () {
                    $('[data-toggle="tooltip"]').tooltip();

                    // Keep modals at the top level so transformed/animated
                    // layout wrappers cannot trap them below the backdrop.
                    $(document).on('show.bs.modal', '.modal', function () {
                        if (this.parentNode !== document.body) {
                            document.body.appendChild(this);
                        }
                    });

                    var root = document.documentElement;
                    var group = document.getElementById('aethThemeToggle');
                    var buttons = group ? Array.prototype.slice.call(group.querySelectorAll('[data-theme-option]')) : [];
                    var themes = @json($themePresets);
                    var defaultTheme = @json($defaultTheme);

                    function resolveTheme(id) {
                        for (var i = 0; i < themes.length; i++) {
                            if (themes[i].id === id) {
                                return themes[i];
                            }
                        }
                        return null;
                    }

                    function applyTheme(id, persist) {
                        var theme = resolveTheme(id) || resolveTheme(defaultTheme) || themes[0];
                        if (!theme) {
                            return;
                        }

                        root.setAttribute('data-theme', theme.id);
                        root.style.colorScheme = theme.mode;

                        var meta = document.querySelector('meta[name="theme-color"]');
                        if (meta && theme.themeColor) {
                            meta.setAttribute('content', theme.themeColor);
                        }

                        try {
                            localStorage.setItem('aeth-theme', theme.id);
                        } catch (e) {}

                        buttons.forEach(function (button) {
                            var active = button.getAttribute('data-theme-option') === theme.id;
                            var option = resolveTheme(button.getAttribute('data-theme-option')) || theme;
                            button.setAttribute('aria-pressed', active ? 'true' : 'false');
                            button.setAttribute('title', active ? option.name + ' theme (active)' : 'Switch to ' + option.name + ' theme');
                        });

                        if (persist) {
                            var token = document.querySelector('meta[name="_token"]');
                            fetch('/api/client/account/theme', {
                                method: 'PUT',
                                credentials: 'same-origin',
                                headers: {
                                    'Content-Type': 'application/json',
                                    Accept: 'application/json',
                                    'X-Requested-With': 'XMLHttpRequest',
                                    'X-CSRF-TOKEN': token ? token.getAttribute('content') : '',
                                },
                                body: JSON.stringify({ theme: theme.id }),
                            }).catch(function (error) {
                                console.error('Failed to save theme preference to account.', error);
                            });
                        }
                    }

                    applyTheme(root.getAttribute('data-theme'), false);

                    buttons.forEach(function (button) {
                        button.addEventListener('click', function () {
                            var next = button.getAttribute('data-theme-option');
                            if (next === root.getAttribute('data-theme')) {
                                return;
                            }

                            applyTheme(next, true);
                        });
                    });
                })
            </script>
        @show
    </body>
</html>
