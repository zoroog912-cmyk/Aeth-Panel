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
    @endphp
    <div class="row">
        <div class="col-xs-12">
            <form action="{{ route('admin.settings.theme') }}" method="POST" id="aethThemeSettingsForm">
                <div class="box">
                    <div class="box-header with-border">
                        <h3 class="box-title">Available Themes</h3>
                        <p class="text-muted" style="margin: 6px 0 0;">
                            Select exactly two themes. Users can switch between the selected themes from anywhere in the panel and their choice is saved to their account.
                        </p>
                    </div>
                    <div class="box-body">
                        <div class="aeth-theme-grid" role="group" aria-label="Available themes">
                            @foreach($presets as $id => $preset)
                                @php $isSelected = in_array($id, $selected, true); @endphp
                                <label class="aeth-theme-card {{ $isSelected ? 'is-selected' : '' }}" data-theme-card="{{ $id }}">
                                    <input
                                        type="checkbox"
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
                                        <span class="aeth-theme-card__topbar"><i></i><i></i><i></i><b></b></span>
                                        <span class="aeth-theme-card__layout">
                                            <span class="aeth-theme-card__sidebar"><i></i><i></i><i></i></span>
                                            <span class="aeth-theme-card__content">
                                                <i class="aeth-theme-card__line"></i>
                                                <i class="aeth-theme-card__line aeth-theme-card__line--short"></i>
                                                <i class="aeth-theme-card__line aeth-theme-card__line--shorter"></i>
                                                <b class="aeth-theme-card__action"></b>
                                            </span>
                                        </span>
                                    </span>
                                    <span class="aeth-theme-card__meta">
                                        <span class="aeth-theme-card__title">
                                            <i class="fa {{ $preset['admin_icon'] }}" aria-hidden="true"></i>
                                            {{ $preset['name'] }}
                                            <span class="aeth-theme-card__badge">{{ ucfirst($preset['mode']) }}</span>
                                        </span>
                                        <span class="aeth-theme-card__description">{{ $preset['description'] }}</span>
                                    </span>
                                    <span class="aeth-theme-card__check" aria-hidden="true"><i class="fa fa-check"></i></span>
                                </label>
                            @endforeach
                        </div>

                        <div class="row" style="margin-top: 22px;">
                            <div class="form-group col-md-6">
                                <label class="control-label" for="themeDefault">Default Theme</label>
                                <div>
                                    <select name="theme:default" id="themeDefault" class="form-control">
                                        @foreach($presets as $id => $preset)
                                            <option value="{{ $id }}" @if($selectedDefault === $id) selected @endif>
                                                {{ $preset['name'] }} ({{ ucfirst($preset['mode']) }})
                                            </option>
                                        @endforeach
                                    </select>
                                    <p class="text-muted">
                                        <small>Used for guests and new users. It must be one of the two selected themes.</small>
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div class="alert alert-info" id="aethThemeLimitNotice" style="display: none; margin-bottom: 0;">
                            Two themes selected. Uncheck one to choose a different theme.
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
@endsection

@section('footer-scripts')
    @parent

    <script>
        (function () {
            var cards = Array.prototype.slice.call(document.querySelectorAll('[data-theme-card]'));
            var defaultSelect = document.getElementById('themeDefault');
            var notice = document.getElementById('aethThemeLimitNotice');

            if (!cards.length || !defaultSelect) {
                return;
            }

            function getSelectedIds() {
                return cards.filter(function (card) {
                    var input = card.querySelector('.aeth-theme-card__input');
                    return input && input.checked;
                }).map(function (card) {
                    return card.getAttribute('data-theme-card');
                });
            }

            function sync() {
                var ids = getSelectedIds();
                var atLimit = ids.length >= 2;

                cards.forEach(function (card) {
                    var input = card.querySelector('.aeth-theme-card__input');
                    if (!input) {
                        return;
                    }

                    var selected = input.checked;
                    var disabled = !selected && atLimit;

                    card.classList.toggle('is-selected', selected);
                    card.classList.toggle('is-disabled', disabled);
                    input.disabled = disabled;
                });

                Array.prototype.slice.call(defaultSelect.options).forEach(function (option) {
                    option.disabled = ids.length > 0 && ids.indexOf(option.value) === -1;
                });

                if (ids.length > 0 && ids.indexOf(defaultSelect.value) === -1) {
                    defaultSelect.value = ids[0];
                }

                if (notice) {
                    notice.style.display = atLimit ? '' : 'none';
                }
            }

            cards.forEach(function (card) {
                var input = card.querySelector('.aeth-theme-card__input');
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

            sync();
        })();
    </script>
@endsection
