@extends('layouts.admin')
@include('partials/admin.settings.nav', ['activeTab' => 'theme'])

@section('title')
    Theme Settings
@endsection

@section('content-header')
    <h1>Theme Settings<small>Choose which theme presets your users can switch between.</small></h1>
    <ol class="breadcrumb">
        <li><a href="{{ route('admin.index') }}">Admin</a></li>
        <li><a href="{{ route('admin.settings') }}">Settings</a></li>
        <li class="active">Theme</li>
    </ol>
@endsection

@section('content')
    @yield('settings::nav')
    @php
        $selected = \Pterodactyl\Support\ThemePresets::parseList(old('theme:enabled', $enabled));
        $selectedDefault = (string) old('theme:default', $defaultTheme);
        $lightCount = count(array_filter($presets, fn ($preset) => $preset['mode'] === 'light'));
        $darkCount = count(array_filter($presets, fn ($preset) => $preset['mode'] === 'dark'));
        $selectedNames = array_map(fn ($id) => $presets[$id]['name'] ?? $id, $selected);
    @endphp
    <div class="row">
        <div class="col-xs-12">
            <form action="{{ route('admin.settings.theme') }}" method="POST" id="aethThemeSettingsForm">
                <div class="box aeth-theme-settings">
                    <div class="box-header with-border">
                        <h3 class="box-title">Available Themes</h3>
                        <p class="text-muted" style="margin: 6px 0 0;">
                            Select exactly two themes. Users can switch between the selected themes from anywhere in the panel and their choice is saved to their account.
                        </p>
                    </div>
                    <div class="box-body">
                        <div class="aeth-theme-toolbar">
                            <div class="aeth-theme-toolbar__info">
                                <span class="aeth-theme-counter" id="aethThemeCounter">
                                    <i class="fa fa-check-circle" aria-hidden="true"></i>
                                    <span><strong id="aethThemeSelectedCount">{{ count($selected) }}</strong> / 2 selected</span>
                                </span>
                                <span class="aeth-theme-toolbar__hint">Pick a pair, preview any theme for 5 seconds, then choose a default.</span>
                            </div>
                            <div class="aeth-theme-filter" role="group" aria-label="Filter themes">
                                <button type="button" class="is-active" data-theme-filter="all" aria-pressed="true">
                                    All <span>{{ count($presets) }}</span>
                                </button>
                                <button type="button" data-theme-filter="light" aria-pressed="false">
                                    Light <span>{{ $lightCount }}</span>
                                </button>
                                <button type="button" data-theme-filter="dark" aria-pressed="false">
                                    Dark <span>{{ $darkCount }}</span>
                                </button>
                            </div>
                        </div>

                        <div class="aeth-theme-grid" id="aethThemeGrid" role="group" aria-label="Available themes">
                            @foreach($presets as $id => $preset)
                                @php $isSelected = in_array($id, $selected, true); @endphp
                                <article
                                    class="aeth-theme-card {{ $isSelected ? 'is-selected' : '' }}"
                                    data-theme-card="{{ $id }}"
                                    data-theme-mode="{{ $preset['mode'] }}"
                                    data-theme-name="{{ $preset['name'] }}"
                                    data-theme-color="{{ $preset['theme_color'] }}"
                                >
                                    <label class="aeth-theme-card__select" for="theme-{{ $id }}">
                                        <input
                                            type="checkbox"
                                            id="theme-{{ $id }}"
                                            class="aeth-theme-card__input"
                                            name="theme:enabled[]"
                                            value="{{ $id }}"
                                            @if($isSelected) checked @endif
                                        />
                                        <span
                                            class="aeth-theme-card__preview"
                                            style="--preview-bg: {{ $preset['swatches'][0] }}; --preview-surface: {{ $preset['swatches'][1] }}; --preview-accent: {{ $preset['swatches'][2] }};"
                                            aria-hidden="true"
                                        >
                                            <span class="aeth-theme-card__glow"></span>
                                            <span class="aeth-theme-card__window">
                                                <span class="aeth-theme-card__topbar">
                                                    <i></i><i></i><i></i>
                                                    <b></b>
                                                </span>
                                                <span class="aeth-theme-card__layout">
                                                    <span class="aeth-theme-card__sidebar">
                                                        <em></em><i></i><i></i><i></i>
                                                    </span>
                                                    <span class="aeth-theme-card__content">
                                                        <b class="aeth-theme-card__headline"></b>
                                                        <i class="aeth-theme-card__line"></i>
                                                        <i class="aeth-theme-card__line aeth-theme-card__line--short"></i>
                                                        <span class="aeth-theme-card__tiles">
                                                            <i></i><i></i><i></i>
                                                        </span>
                                                        <b class="aeth-theme-card__action"></b>
                                                    </span>
                                                </span>
                                            </span>
                                            <span class="aeth-theme-card__mode">
                                                <i class="fa {{ $preset['admin_icon'] }}" aria-hidden="true"></i>
                                                {{ ucfirst($preset['mode']) }}
                                            </span>
                                        </span>
                                        <span class="aeth-theme-card__meta">
                                            <span class="aeth-theme-card__title">
                                                <span class="aeth-theme-card__swatch" style="--swatch-a: {{ $preset['swatches'][0] }}; --swatch-b: {{ $preset['swatches'][1] }}; --swatch-c: {{ $preset['swatches'][2] }};"></span>
                                                {{ $preset['name'] }}
                                            </span>
                                            <span class="aeth-theme-card__description">{{ $preset['description'] }}</span>
                                        </span>
                                    </label>
                                    <div class="aeth-theme-card__footer">
                                        <span class="aeth-theme-card__status" data-theme-status>
                                            <i class="fa {{ $isSelected ? 'fa-check' : 'fa-plus' }}" aria-hidden="true"></i>
                                            <span>{{ $isSelected ? 'Selected' : 'Click to select' }}</span>
                                        </span>
                                        <button
                                            type="button"
                                            class="aeth-theme-card__demo"
                                            data-theme-demo="{{ $id }}"
                                            title="Preview this theme for 5 seconds"
                                        >
                                            <i class="fa fa-play" aria-hidden="true"></i>
                                            <span>Demo 5s</span>
                                        </button>
                                    </div>
                                    <span class="aeth-theme-card__check" aria-hidden="true"><i class="fa fa-check"></i></span>
                                </article>
                            @endforeach
                        </div>

                        <div class="alert alert-info aeth-theme-limit" id="aethThemeLimitNotice" style="display: none;">
                            <i class="fa fa-info-circle" aria-hidden="true"></i>
                            Two themes selected. Uncheck one to choose a different theme.
                        </div>

                        <div class="aeth-theme-default">
                            <div class="row">
                                <div class="form-group col-md-6">
                                    <label class="control-label" for="themeDefault">Default Theme</label>
                                    <div>
                                        <select name="theme:default" id="themeDefault" class="form-control">
                                            @foreach($presets as $id => $preset)
                                                <option
                                                    value="{{ $id }}"
                                                    @if($selectedDefault === $id) selected @endif
                                                    @if(!in_array($id, $selected, true)) disabled @endif
                                                >
                                                    {{ $preset['name'] }} ({{ ucfirst($preset['mode']) }})
                                                </option>
                                            @endforeach
                                        </select>
                                        <p class="text-muted">
                                            <small>Used for guests and new users. It must be one of the two selected themes.</small>
                                        </p>
                                    </div>
                                </div>
                                <div class="form-group col-md-6">
                                    <span class="control-label">Selected Pair</span>
                                    <div class="aeth-theme-default__pair" id="aethThemeDefaultHint">
                                        @if(count($selectedNames))
                                            @foreach($selectedNames as $name)
                                                <span class="aeth-theme-pill">{{ $name }}</span>
                                            @endforeach
                                        @else
                                            <span class="aeth-theme-default__empty">Select two themes to enable switching.</span>
                                        @endif
                                    </div>
                                    <p class="text-muted"><small>Users will only see these two themes in their theme switcher.</small></p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="box-footer">
                        {!! csrf_field() !!}
                        <button type="submit" name="_method" value="PATCH" class="btn btn-sm btn-primary pull-right">Save</button>
                    </div>
                </div>
            </form>
        </div>
    </div>

    <div class="aeth-demo-bar" id="aethDemoBar" role="status" aria-live="polite" hidden>
        <span class="aeth-demo-bar__dot" aria-hidden="true"></span>
        <span class="aeth-demo-bar__text">
            Previewing <strong id="aethDemoName"></strong>
            <span class="aeth-demo-bar__count">Returning in <strong id="aethDemoSeconds">5</strong>s</span>
        </span>
        <button type="button" class="aeth-demo-bar__stop" id="aethDemoStop">
            <i class="fa fa-times" aria-hidden="true"></i> Stop demo
        </button>
        <span class="aeth-demo-bar__progress" aria-hidden="true"></span>
    </div>
@endsection

@section('footer-scripts')
    @parent

    <script>
        (function () {
            var cards = Array.prototype.slice.call(document.querySelectorAll('[data-theme-card]'));
            var filters = Array.prototype.slice.call(document.querySelectorAll('[data-theme-filter]'));
            var defaultSelect = document.getElementById('themeDefault');
            var defaultHint = document.getElementById('aethThemeDefaultHint');
            var notice = document.getElementById('aethThemeLimitNotice');
            var counter = document.getElementById('aethThemeSelectedCount');
            var counterWrap = document.getElementById('aethThemeCounter');
            var demoBar = document.getElementById('aethDemoBar');
            var demoName = document.getElementById('aethDemoName');
            var demoSeconds = document.getElementById('aethDemoSeconds');
            var demoStop = document.getElementById('aethDemoStop');

            if (!cards.length || !defaultSelect) {
                return;
            }

            var cardMap = {};
            cards.forEach(function (card) {
                cardMap[card.getAttribute('data-theme-card')] = card;
            });

            function inputFor(card) {
                return card.querySelector('.aeth-theme-card__input');
            }

            function getSelectedIds() {
                return cards
                    .filter(function (card) {
                        var input = inputFor(card);
                        return input && input.checked;
                    })
                    .map(function (card) {
                        return card.getAttribute('data-theme-card');
                    });
            }

            function setPillList(ids) {
                if (!defaultHint) {
                    return;
                }

                defaultHint.textContent = '';

                if (!ids.length) {
                    var empty = document.createElement('span');
                    empty.className = 'aeth-theme-default__empty';
                    empty.textContent = 'Select two themes to enable switching.';
                    defaultHint.appendChild(empty);
                    return;
                }

                ids.forEach(function (id) {
                    var card = cardMap[id];
                    var pill = document.createElement('span');
                    pill.className = 'aeth-theme-pill';
                    pill.textContent = card ? card.getAttribute('data-theme-name') : id;
                    defaultHint.appendChild(pill);
                });
            }

            function sync() {
                var ids = getSelectedIds();
                var atLimit = ids.length >= 2;

                cards.forEach(function (card) {
                    var input = inputFor(card);
                    if (!input) {
                        return;
                    }

                    var selected = input.checked;
                    var disabled = !selected && atLimit;
                    var status = card.querySelector('[data-theme-status]');

                    card.classList.toggle('is-selected', selected);
                    card.classList.toggle('is-disabled', disabled);
                    input.disabled = disabled;

                    if (status) {
                        var icon = status.querySelector('i');
                        var label = status.querySelector('span');
                        status.classList.toggle('is-selected', selected);
                        if (icon) {
                            icon.className = 'fa ' + (selected ? 'fa-check' : 'fa-plus');
                        }
                        if (label) {
                            label.textContent = selected ? 'Selected' : disabled ? 'Limit reached' : 'Click to select';
                        }
                    }
                });

                Array.prototype.slice.call(defaultSelect.options).forEach(function (option) {
                    option.disabled = ids.length > 0 && ids.indexOf(option.value) === -1;
                });

                if (ids.length > 0 && ids.indexOf(defaultSelect.value) === -1) {
                    defaultSelect.value = ids[0];
                }

                defaultSelect.disabled = ids.length === 0;

                if (counter) {
                    counter.textContent = String(ids.length);
                }
                if (counterWrap) {
                    counterWrap.classList.toggle('is-complete', ids.length === 2);
                }
                if (notice) {
                    notice.style.display = atLimit ? '' : 'none';
                }

                setPillList(ids);
            }

            cards.forEach(function (card) {
                var input = inputFor(card);
                if (!input) {
                    return;
                }

                input.addEventListener('change', function () {
                    if (getSelectedIds().length > 2) {
                        input.checked = false;
                    }
                    sync();
                });
            });

            filters.forEach(function (button) {
                button.addEventListener('click', function () {
                    var mode = button.getAttribute('data-theme-filter');

                    filters.forEach(function (other) {
                        var active = other === button;
                        other.classList.toggle('is-active', active);
                        other.setAttribute('aria-pressed', active ? 'true' : 'false');
                    });

                    cards.forEach(function (card) {
                        var matches = mode === 'all' || card.getAttribute('data-theme-mode') === mode;
                        card.classList.toggle('is-filtered-out', !matches);
                    });
                });
            });

            // Theme demo (5 second full-page preview that automatically reverts).
            var root = document.documentElement;
            var themeMeta = document.querySelector('meta[name="theme-color"]');
            var demoButtons = Array.prototype.slice.call(document.querySelectorAll('[data-theme-demo]'));
            var demo = {
                active: false,
                currentId: null,
                original: null,
                timeout: null,
                interval: null,
                remaining: 5,
            };

            function resetDemoButtons(activeId) {
                demoButtons.forEach(function (button) {
                    var isActive = activeId && button.getAttribute('data-theme-demo') === activeId;
                    var icon = button.querySelector('i');
                    var label = button.querySelector('span');

                    button.classList.toggle('is-active', Boolean(isActive));
                    if (icon) {
                        icon.className = 'fa ' + (isActive ? 'fa-stop' : 'fa-play');
                    }
                    if (label) {
                        label.textContent = isActive ? 'Stop demo' : 'Demo 5s';
                    }
                });
            }

            function applyDemoTheme(id) {
                var card = cardMap[id];
                if (!card) {
                    return;
                }

                root.setAttribute('data-theme', id);
                root.style.colorScheme = card.getAttribute('data-theme-mode') || 'light';

                if (themeMeta && card.getAttribute('data-theme-color')) {
                    themeMeta.setAttribute('content', card.getAttribute('data-theme-color'));
                }
            }

            function restoreDemo() {
                if (demo.timeout) {
                    window.clearTimeout(demo.timeout);
                    demo.timeout = null;
                }
                if (demo.interval) {
                    window.clearInterval(demo.interval);
                    demo.interval = null;
                }

                if (demo.original) {
                    root.setAttribute('data-theme', demo.original.theme);
                    root.style.colorScheme = demo.original.scheme;

                    if (themeMeta && demo.original.themeColor) {
                        themeMeta.setAttribute('content', demo.original.themeColor);
                    }
                }

                demo.active = false;
                demo.currentId = null;
                demo.original = null;
                demo.remaining = 5;

                if (demoBar) {
                    demoBar.hidden = true;
                    demoBar.classList.remove('is-running');
                }

                resetDemoButtons(null);
            }

            function startDemo(id) {
                var card = cardMap[id];
                if (!card) {
                    return;
                }

                if (demo.active && demo.currentId === id) {
                    restoreDemo();
                    return;
                }

                if (!demo.active) {
                    demo.original = {
                        theme: root.getAttribute('data-theme') || 'light',
                        scheme: root.style.colorScheme || '',
                        themeColor: themeMeta ? themeMeta.getAttribute('content') : '',
                    };
                    demo.active = true;
                }

                if (demo.timeout) {
                    window.clearTimeout(demo.timeout);
                }
                if (demo.interval) {
                    window.clearInterval(demo.interval);
                }

                demo.currentId = id;
                demo.remaining = 5;
                applyDemoTheme(id);

                if (demoBar) {
                    demoBar.hidden = false;
                    demoBar.classList.remove('is-running');
                    // Restart the 5 second progress animation.
                    void demoBar.offsetWidth;
                    demoBar.classList.add('is-running');
                }
                if (demoName) {
                    demoName.textContent = card.getAttribute('data-theme-name') || id;
                }
                if (demoSeconds) {
                    demoSeconds.textContent = String(demo.remaining);
                }

                resetDemoButtons(id);

                demo.interval = window.setInterval(function () {
                    demo.remaining = Math.max(0, demo.remaining - 1);
                    if (demoSeconds) {
                        demoSeconds.textContent = String(demo.remaining);
                    }
                }, 1000);

                demo.timeout = window.setTimeout(restoreDemo, 5000);
            }

            demoButtons.forEach(function (button) {
                button.addEventListener('click', function () {
                    startDemo(button.getAttribute('data-theme-demo'));
                });
            });

            if (demoStop) {
                demoStop.addEventListener('click', restoreDemo);
            }

            document.addEventListener('keydown', function (event) {
                if (event.key === 'Escape' && demo.active) {
                    restoreDemo();
                }
            });

            // Restore before the header theme switcher changes the saved theme.
            document.addEventListener(
                'click',
                function (event) {
                    if (demo.active && event.target && event.target.closest && event.target.closest('#aethThemeToggle [data-theme-option]')) {
                        restoreDemo();
                    }
                },
                true
            );

            sync();
        })();
    </script>
@endsection
