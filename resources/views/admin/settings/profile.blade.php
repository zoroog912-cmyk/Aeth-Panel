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
    <div class="row">
        <div class="col-xs-12">
            <form action="{{ route('admin.settings.profile') }}" method="POST">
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
                            <div class="form-group col-md-12">
                                <label class="control-label" for="profileDescription">Panel Description</label>
                                <div>
                                    <textarea class="form-control" id="profileDescription" name="profile:description" rows="3" placeholder="Deploy, monitor, and manage game servers from one clean, fast control panel.">{{ old('profile:description', config('profile.description')) }}</textarea>
                                    <p class="text-muted"><small>Used for the page description and social sharing previews.</small></p>
                                </div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-6">
                                <label class="control-label" for="profileLogoUrl">Logo URL</label>
                                <div>
                                    <input type="text" class="form-control" id="profileLogoUrl" name="profile:logo_url" value="{{ old('profile:logo_url', config('profile.logo_url')) }}" placeholder="/favicons/logo.png or https://example.com/logo.png" />
                                    <p class="text-muted"><small>Optional URL or path to a custom logo displayed in the admin header. Leave blank to use the default brand mark.</small></p>
                                </div>
                            </div>
                            <div class="form-group col-md-6">
                                <label class="control-label" for="profileFaviconUrl">Favicon URL</label>
                                <div>
                                    <input type="text" class="form-control" id="profileFaviconUrl" name="profile:favicon_url" value="{{ old('profile:favicon_url', config('profile.favicon_url')) }}" placeholder="/favicons/favicon-32x32.png or https://example.com/favicon.ico" />
                                    <p class="text-muted"><small>Optional URL or path to a custom favicon. Leave blank to use the default AethCloud favicon set.</small></p>
                                </div>
                            </div>
                        </div>
                        <div class="row">
                            <div class="form-group col-md-12">
                                <label class="control-label" for="profileOgImageUrl">Discord Preview Banner URL</label>
                                <div>
                                    <input type="text" class="form-control" id="profileOgImageUrl" name="profile:og_image_url" value="{{ old('profile:og_image_url', config('profile.og_image_url')) }}" placeholder="/og-aethcloud.png or https://example.com/discord-banner.png" />
                                    <p class="text-muted"><small>Banner image shown when your panel link is shared on Discord, Twitter/X, and other platforms. Recommended size: 1200 &times; 630. Leave blank to use the default AethCloud banner.</small></p>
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
@endsection
