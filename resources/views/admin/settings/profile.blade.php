@extends('layouts.admin')
@include('partials/admin.settings.nav', ['activeTab' => 'profile'])

@section('title')
    Profile Settings
@endsection

@section('content-header')
    <h1>Profile Settings<small>Customize your panel branding and public profile.</small></h1>
    <ol class="breadcrumb">
        <li><a href="{{ route('admin.index') }}">Admin</a></li>
        <li><a href="{{ route('admin.settings') }}">Settings</a></li>
        <li class="active">Profile</li>
    </ol>
@endsection

@section('content')
    @yield('settings::nav')
    @php
        $defaultLogo = trim((string) config('profile.default_logo_url', '/images/branding/krypton-hosting-logo.png'));
        $defaultFavicon = trim((string) config('profile.default_favicon_url', '/favicons/favicon-32x32.png'));
        $defaultOgImage = trim((string) config('profile.default_og_image_url', '/og-krypton-hosting.png'));
        $currentLogo = trim((string) config('profile.logo_url')) ?: $defaultLogo;
        $currentFavicon = trim((string) config('profile.favicon_url')) ?: $defaultFavicon;
        $currentOgImage = trim((string) config('profile.og_image_url')) ?: $defaultOgImage;
        $hasCustomLogo = str_starts_with($currentLogo, '/branding/');
        $hasCustomFavicon = str_starts_with($currentFavicon, '/branding/');
        $hasCustomOgImage = str_starts_with($currentOgImage, '/branding/');
        $logoStatusLabel = $hasCustomLogo ? 'Current image' : ($currentLogo === $defaultLogo ? 'Using default logo' : 'Using configured image');
        $faviconStatusLabel = $hasCustomFavicon ? 'Current image' : ($currentFavicon === $defaultFavicon ? 'Using default favicon' : 'Using configured image');
        $ogStatusLabel = $hasCustomOgImage ? 'Current image' : ($currentOgImage === $defaultOgImage ? 'Using default banner' : 'Using configured image');
    @endphp
    <form action="{{ route('admin.settings.profile') }}" method="POST" enctype="multipart/form-data">
        <div class="row">
            <div class="col-xs-12">
                <div class="box">
                    <div class="box-header with-border">
                        <h3 class="box-title">Panel Profile</h3>
                    </div>
                    <div class="box-body">
                        <div class="row">
                            <div class="form-group col-md-6">
                                <label class="control-label" for="profileName">Panel Name</label>
                                <div>
                                    <input type="text" class="form-control" id="profileName" name="app:name" value="{{ old('app:name', config('app.name')) }}" required />
                                    <p class="text-muted"><small>The name used throughout the panel, browser title, and emails sent to clients.</small></p>
                                </div>
                            </div>
                            <div class="form-group col-md-6">
                                <label class="control-label" for="profileTagline">Tagline</label>
                                <div>
                                    <input type="text" class="form-control" id="profileTagline" name="profile:tagline" value="{{ old('profile:tagline', config('profile.tagline')) }}" placeholder="Game Server Hosting Panel" />
                                    <p class="text-muted"><small>A short subtitle shown in the browser title and page metadata.</small></p>
                                </div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-12" style="margin-bottom: 0;">
                                <label class="control-label" for="profileDescription">Panel Description</label>
                                <div>
                                    <textarea class="form-control" id="profileDescription" name="profile:description" rows="3" placeholder="Deploy, monitor, and manage game servers from one clean, fast control panel.">{{ old('profile:description', config('profile.description')) }}</textarea>
                                    <p class="text-muted"><small>Used for the page description and social sharing previews.</small></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div class="row">
            <div class="col-xs-12">
                <div class="box">
                    <div class="box-header with-border">
                        <h3 class="box-title">Branding &amp; Social Preview</h3>
                        <p class="text-muted" style="margin: 6px 0 0;">
                            Upload your own images directly. Files are stored securely on the panel and served without needing a public storage link.
                        </p>
                    </div>
                    <div class="box-body">
                        <div class="row">
                            <div class="form-group col-md-6">
                                <label class="control-label" for="profileLogo">Panel Logo</label>
                                <div class="aeth-upload" data-upload-field="logo">
                                    <div class="aeth-upload__preview aeth-upload__preview--logo">
                                        <span class="aeth-upload__placeholder" data-upload-placeholder hidden>
                                            <i class="fa fa-picture-o" aria-hidden="true"></i>
                                        </span>
                                        <img
                                            src="{{ $currentLogo }}"
                                            alt="Current panel logo"
                                            data-upload-preview
                                        />
                                    </div>
                                    <div class="aeth-upload__body">
                                        <div class="aeth-upload__controls">
                                            <label class="btn btn-sm btn-default aeth-upload__pick">
                                                <i class="fa fa-upload" aria-hidden="true"></i> Choose logo
                                                <input
                                                    type="file"
                                                    id="profileLogo"
                                                    name="logo"
                                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                                    class="aeth-upload__input"
                                                    data-upload-input
                                                />
                                            </label>
                                            <span class="aeth-upload__filename" data-upload-filename>
                                                {{ $logoStatusLabel }}
                                            </span>
                                        </div>
                                        <p class="text-muted">
                                            <small>PNG, JPG, WEBP or GIF up to 2 MB. Displayed in the panel header, sign-in pages, admin area and emails. Transparent square images work best. Leave empty to use the default Krypton Hosting logo.</small>
                                        </p>
                                        @if($hasCustomLogo)
                                            <label class="aeth-upload__remove">
                                                <input type="checkbox" name="remove_logo" value="1" @if(old('remove_logo')) checked @endif /> Remove current logo
                                            </label>
                                        @endif
                                    </div>
                                </div>
                            </div>

                            <div class="form-group col-md-6">
                                <label class="control-label" for="profileFavicon">Favicon</label>
                                <div class="aeth-upload" data-upload-field="favicon">
                                    <div class="aeth-upload__preview aeth-upload__preview--favicon">
                                        <span class="aeth-upload__placeholder" data-upload-placeholder hidden>
                                            <i class="fa fa-star-o" aria-hidden="true"></i>
                                        </span>
                                        <img
                                            src="{{ $currentFavicon }}"
                                            alt="Current favicon"
                                            data-upload-preview
                                        />
                                    </div>
                                    <div class="aeth-upload__body">
                                        <div class="aeth-upload__controls">
                                            <label class="btn btn-sm btn-default aeth-upload__pick">
                                                <i class="fa fa-upload" aria-hidden="true"></i> Choose favicon
                                                <input
                                                    type="file"
                                                    id="profileFavicon"
                                                    name="favicon"
                                                    accept="image/png,image/jpeg,image/webp,image/gif,image/x-icon,image/vnd.microsoft.icon,.ico"
                                                    class="aeth-upload__input"
                                                    data-upload-input
                                                />
                                            </label>
                                            <span class="aeth-upload__filename" data-upload-filename>
                                                {{ $faviconStatusLabel }}
                                            </span>
                                        </div>
                                        <p class="text-muted">
                                            <small>PNG, JPG, WEBP, GIF or ICO up to 1 MB. Use a square image (32 &times; 32 or 64 &times; 64) for the browser tab. Leave empty to use the default Krypton Hosting icons.</small>
                                        </p>
                                        @if($hasCustomFavicon)
                                            <label class="aeth-upload__remove">
                                                <input type="checkbox" name="remove_favicon" value="1" @if(old('remove_favicon')) checked @endif /> Remove current favicon
                                            </label>
                                        @endif
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="row" style="margin-top: 4px;">
                            <div class="form-group col-md-12" style="margin-bottom: 0;">
                                <label class="control-label" for="profileOgImage">Discord Preview Banner</label>
                                <div class="aeth-upload aeth-upload--banner" data-upload-field="og_image">
                                    <div class="aeth-upload__preview aeth-upload__preview--banner">
                                        <span class="aeth-upload__placeholder" data-upload-placeholder hidden>
                                            <i class="fa fa-image" aria-hidden="true"></i>
                                        </span>
                                        <img
                                            src="{{ $currentOgImage }}"
                                            alt="Current Discord preview banner"
                                            data-upload-preview
                                        />
                                    </div>
                                    <div class="aeth-upload__body">
                                        <div class="aeth-upload__controls">
                                            <label class="btn btn-sm btn-default aeth-upload__pick">
                                                <i class="fa fa-upload" aria-hidden="true"></i> Choose banner
                                                <input
                                                    type="file"
                                                    id="profileOgImage"
                                                    name="og_image"
                                                    accept="image/png,image/jpeg,image/webp,image/gif"
                                                    class="aeth-upload__input"
                                                    data-upload-input
                                                />
                                            </label>
                                            <span class="aeth-upload__filename" data-upload-filename>
                                                {{ $ogStatusLabel }}
                                            </span>
                                        </div>
                                        <p class="text-muted">
                                            <small>PNG, JPG, WEBP or GIF up to 4 MB. Shown when your panel link is shared on Discord, Twitter/X, and other platforms. Recommended size: 1200 &times; 630. Leave empty to use the default Krypton Hosting banner.</small>
                                        </p>
                                        @if($hasCustomOgImage)
                                            <label class="aeth-upload__remove">
                                                <input type="checkbox" name="remove_og_image" value="1" @if(old('remove_og_image')) checked @endif /> Remove current banner
                                            </label>
                                        @endif
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="box-footer">
                        {!! csrf_field() !!}
                        <button type="submit" name="_method" value="PATCH" class="btn btn-sm btn-primary pull-right">Save</button>
                    </div>
                </div>
            </div>
        </div>
    </form>
@endsection

@section('footer-scripts')
    @parent

    <script>
        (function () {
            var fields = Array.prototype.slice.call(document.querySelectorAll('[data-upload-field]'));

            fields.forEach(function (field) {
                var input = field.querySelector('[data-upload-input]');
                var preview = field.querySelector('[data-upload-preview]');
                var placeholder = field.querySelector('[data-upload-placeholder]');
                var filename = field.querySelector('[data-upload-filename]');
                var remove = field.querySelector('input[type="checkbox"][name^="remove_"]');

                if (!input) {
                    return;
                }

                input.addEventListener('change', function () {
                    var file = input.files && input.files[0];

                    if (!file) {
                        return;
                    }

                    if (filename) {
                        filename.textContent = file.name;
                    }

                    if (remove) {
                        remove.checked = false;
                        field.classList.remove('is-removing');
                    }

                    if (preview && window.URL && window.URL.createObjectURL) {
                        var previous = preview.getAttribute('data-object-url');
                        if (previous) {
                            window.URL.revokeObjectURL(previous);
                        }
                        var objectUrl = window.URL.createObjectURL(file);
                        preview.setAttribute('data-object-url', objectUrl);
                        preview.src = objectUrl;
                        preview.hidden = false;
                    }

                    if (placeholder) {
                        placeholder.hidden = true;
                    }
                });

                if (remove) {
                    remove.addEventListener('change', function () {
                        field.classList.toggle('is-removing', remove.checked);
                    });
                }
            });
        })();
    </script>
@endsection
