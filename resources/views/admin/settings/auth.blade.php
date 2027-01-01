@extends('layouts.admin')
@include('partials/admin.settings.nav', ['activeTab' => 'auth'])

@section('title')
    Auth Settings
@endsection

@section('content-header')
    <h1>Auth Settings<small>Configure the social providers used to sign up and log in.</small></h1>
    <ol class="breadcrumb">
        <li><a href="{{ route('admin.index') }}">Admin</a></li>
        <li><a href="{{ route('admin.settings') }}">Settings</a></li>
        <li class="active">Auth</li>
    </ol>
@endsection

@section('content')
    @yield('settings::nav')
    <div class="row">
        <div class="col-xs-12">
            <div class="alert alert-info">
                <i class="fa fa-info-circle" aria-hidden="true"></i>
                Password sign-in and registration are disabled. Users sign up and log in with a verified social account, and accounts with the same verified email address are linked automatically. Only enabled providers with a Client ID and Client Secret appear on the sign-in screen.
            </div>
            @if($smtpConfigured)
                <div class="alert alert-info">
                    <i class="fa fa-envelope-o" aria-hidden="true"></i>
                    Branded login and account-created emails are being sent using your configured SMTP settings.
                </div>
            @else
                <div class="alert alert-warning">
                    <i class="fa fa-exclamation-triangle" aria-hidden="true"></i>
                    SMTP is not configured yet, so branded login and account-created emails will be skipped. Configure SMTP in <a href="{{ route('admin.settings.mail') }}">Settings &rarr; Mail</a> to send them.
                </div>
            @endif
        </div>
    </div>

    <form action="{{ route('admin.settings.auth') }}" method="POST" id="aethAuthSettingsForm">
        {!! csrf_field() !!}
        <div class="row">
            @foreach($providers as $provider)
                @php
                    $id = $provider['id'];
                    $enabled = filter_var(old("services:$id:enabled", $provider['enabled'] ? '1' : '0'), FILTER_VALIDATE_BOOLEAN);
                    $clientId = old("services:$id:client_id", $provider['client_id']);
                    $hasSecret = (bool) $provider['has_secret'];
                    $isActive = $enabled && $clientId !== '' && $hasSecret;
                @endphp
                <div class="col-xs-12">
                    <div
                        class="box aeth-auth-provider {{ $enabled ? 'is-enabled' : '' }}"
                        data-auth-provider="{{ $id }}"
                        data-has-secret="{{ $hasSecret ? '1' : '0' }}"
                    >
                        <div class="box-header with-border aeth-auth-provider__header">
                            <div class="aeth-auth-provider__identity">
                                <span class="aeth-auth-provider__icon" style="--provider-color: {{ $provider['color'] }};">
                                    <i class="fa {{ $provider['admin_icon'] }}" aria-hidden="true"></i>
                                </span>
                                <div>
                                    <h3 class="box-title">{{ $provider['name'] }}</h3>
                                    <p class="text-muted no-margin">{{ $provider['description'] }}</p>
                                </div>
                            </div>
                            <div class="aeth-auth-provider__controls">
                                <span class="aeth-auth-badge {{ $isActive ? 'is-active' : ($enabled ? 'is-warning' : 'is-muted') }}" data-auth-status>
                                    {{ $isActive ? 'Active' : ($enabled ? 'Needs credentials' : 'Disabled') }}
                                </span>
                                <label class="aeth-auth-switch" for="auth-{{ $id }}-enabled">
                                    <input type="hidden" name="services:{{ $id }}:enabled" value="0" />
                                    <input
                                        type="checkbox"
                                        id="auth-{{ $id }}-enabled"
                                        name="services:{{ $id }}:enabled"
                                        value="1"
                                        @if($enabled) checked @endif
                                        data-auth-toggle
                                    />
                                    <span class="aeth-auth-switch__track" aria-hidden="true">
                                        <span class="aeth-auth-switch__thumb"></span>
                                    </span>
                                    <span class="aeth-auth-switch__label">Enabled</span>
                                </label>
                            </div>
                        </div>
                        <div class="box-body">
                            <div class="row">
                                <div class="form-group col-md-6">
                                    <label class="control-label" for="auth-{{ $id }}-client-id">{{ $provider['name'] }} Client ID</label>
                                    <div>
                                        <input
                                            type="text"
                                            class="form-control"
                                            id="auth-{{ $id }}-client-id"
                                            name="services:{{ $id }}:client_id"
                                            value="{{ $clientId }}"
                                            autocomplete="off"
                                            spellcheck="false"
                                        />
                                        <p class="text-muted"><small>The OAuth client ID issued by {{ $provider['name'] }}.</small></p>
                                    </div>
                                </div>
                                <div class="form-group col-md-6">
                                    <label class="control-label" for="auth-{{ $id }}-client-secret">
                                        {{ $provider['name'] }} Client Secret
                                        @if($hasSecret)
                                            <span class="aeth-auth-badge is-active aeth-auth-badge--inline">Saved</span>
                                        @endif
                                    </label>
                                    <div>
                                        <input
                                            type="password"
                                            class="form-control"
                                            id="auth-{{ $id }}-client-secret"
                                            name="services:{{ $id }}:client_secret"
                                            value=""
                                            autocomplete="new-password"
                                            placeholder="{{ $hasSecret ? 'Leave blank to keep the saved secret' : 'Enter the client secret' }}"
                                        />
                                        <p class="text-muted">
                                            <small>
                                                Leave blank to keep the existing secret.
                                                Enter <code>!e</code> to remove the saved secret (enable another provider first).
                                            </small>
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="form-group col-md-12" style="margin-bottom: 0;">
                                    <label class="control-label" for="auth-{{ $id }}-redirect">Authorized Redirect URI</label>
                                    <div class="input-group aeth-auth-redirect">
                                        <input
                                            type="text"
                                            class="form-control"
                                            id="auth-{{ $id }}-redirect"
                                            value="{{ $provider['redirect_uri'] }}"
                                            readonly
                                            onclick="this.select();"
                                        />
                                        <span class="input-group-btn">
                                            <button
                                                type="button"
                                                class="btn btn-default"
                                                data-copy-target="auth-{{ $id }}-redirect"
                                            >
                                                <i class="fa fa-copy" aria-hidden="true"></i> Copy
                                            </button>
                                        </span>
                                    </div>
                                    <p class="text-muted">
                                        <small>
                                            Add this exact callback URL in the
                                            <a href="{{ $provider['console_url'] }}" target="_blank" rel="noopener noreferrer">{{ $provider['name'] }} developer console</a>.
                                            Requested scopes: <code>{{ implode(', ', $provider['scopes']) }}</code>.
                                        </small>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            @endforeach
        </div>

        <div class="row">
            <div class="col-xs-12">
                <div class="box aeth-auth-otp">
                    <div class="box-header with-border aeth-auth-provider__header">
                        <div class="aeth-auth-provider__identity">
                            <span class="aeth-auth-provider__icon" style="--provider-color: var(--aeth-accent-border);">
                                <i class="fa fa-envelope" aria-hidden="true"></i>
                            </span>
                            <div>
                                <h3 class="box-title">Email OTP sign-in</h3>
                                <p class="text-muted no-margin">Sign in with a 6-digit code sent to your email.</p>
                            </div>
                        </div>
                        <div class="aeth-auth-provider__controls">
                            <label class="aeth-auth-switch" for="auth-email-otp-enabled">
                                <input type="hidden" name="auth:email_otp:enabled" value="0" />
                                <input
                                    type="checkbox"
                                    id="auth-email-otp-enabled"
                                    name="auth:email_otp:enabled"
                                    value="1"
                                    @if(filter_var(old("auth:email_otp:enabled", $emailOtpEnabled ? '1' : '0'), FILTER_VALIDATE_BOOLEAN)) checked @endif
                                    data-auth-toggle
                                />
                                <span class="aeth-auth-switch__track" aria-hidden="true">
                                    <span class="aeth-auth-switch__thumb"></span>
                                </span>
                                <span class="aeth-auth-switch__label">Enabled</span>
                            </label>
                        </div>
                    </div>
                    <div class="box-body">
                        <p class="text-muted no-margin">
                            When enabled, the sign-in screen shows a "Login with OTP" option. Enter your email, a
                            6-digit code is emailed, and the code is valid for 1 hour. It can only be used once,
                            and no new code is sent during that hour.
                        </p>
                        @if(!$smtpConfigured)
                            <div class="alert alert-warning">
                                <i class="fa fa-exclamation-triangle" aria-hidden="true"></i>
                                SMTP is not configured, so the OTP email cannot be sent.
                            </div>
                        @endif
                    </div>
                </div>
            </div>
        </div>

        <div class="row">
            <div class="col-xs-12">
                <div class="box">
                    <div class="box-body">
                        <p class="text-muted no-margin">
                            At least one provider must remain enabled. If SMTP is configured, branded account-created and login notification emails are sent automatically after sign-in.
                        </p>
                    </div>
                    <div class="box-footer">
                        <button type="submit" name="_method" value="PATCH" class="btn btn-sm btn-primary pull-right">
                            Save Auth Settings
                        </button>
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
            var providers = Array.prototype.slice.call(document.querySelectorAll('[data-auth-provider]'));

            providers.forEach(function (provider) {
                var toggle = provider.querySelector('[data-auth-toggle]');
                var clientId = provider.querySelector('input[name$=":client_id"]');
                var clientSecret = provider.querySelector('input[name$=":client_secret"]');
                var status = provider.querySelector('[data-auth-status]');

                if (!toggle || !status) {
                    return;
                }

                var sync = function () {
                    var enabled = toggle.checked;
                    var hasSecret = provider.getAttribute('data-has-secret') === '1' ||
                        (clientSecret && clientSecret.value.trim().length > 0);
                    var hasCredentials = clientId && clientId.value.trim().length > 0 && hasSecret;

                    provider.classList.toggle('is-enabled', enabled);
                    status.classList.remove('is-active', 'is-warning', 'is-muted');
                    status.classList.add(enabled ? (hasCredentials ? 'is-active' : 'is-warning') : 'is-muted');
                    status.textContent = enabled ? (hasCredentials ? 'Active' : 'Needs credentials') : 'Disabled';
                };

                toggle.addEventListener('change', sync);

                if (clientId) {
                    clientId.addEventListener('input', sync);
                }

                if (clientSecret) {
                    clientSecret.addEventListener('input', sync);
                }

                sync();
            });

            var copyButtons = Array.prototype.slice.call(document.querySelectorAll('[data-copy-target]'));

            copyButtons.forEach(function (button) {
                button.addEventListener('click', function () {
                    var target = document.getElementById(button.getAttribute('data-copy-target'));

                    if (!target) {
                        return;
                    }

                    var done = function () {
                        var original = button.innerHTML;
                        button.innerHTML = '<i class="fa fa-check" aria-hidden="true"></i> Copied';
                        window.setTimeout(function () {
                            button.innerHTML = original;
                        }, 1800);
                    };

                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(target.value).then(done).catch(function () {
                            target.select();
                            document.execCommand('copy');
                            done();
                        });
                    } else {
                        target.select();
                        document.execCommand('copy');
                        done();
                    }
                });
            });
        })();
    </script>
@endsection
