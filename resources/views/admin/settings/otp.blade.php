@extends('layouts.admin')
@include('partials/admin.settings.nav', ['activeTab' => 'otp'])

@section('title')
    Email OTP Settings
@endsection

@section('content-header')
    <h1>Email OTP Settings<small>Configure one-time email code sign-in for your panel.</small></h1>
    <ol class="breadcrumb">
        <li><a href="{{ route('admin.index') }}">Admin</a></li>
        <li><a href="{{ route('admin.settings') }}">Settings</a></li>
        <li class="active">Email OTP</li>
    </ol>
@endsection

@section('content')
    @yield('settings::nav')
    <div class="row">
        <div class="col-xs-12">
            <div class="alert alert-info">
                <i class="fa fa-info-circle" aria-hidden="true"></i>
                Email OTP sign-in is separate from social providers. It lets existing accounts sign in with a 6-digit
                code sent to their account email address. Unknown email addresses are never signed up automatically.
            </div>
            @if($smtpConfigured)
                <div class="alert alert-success">
                    <i class="fa fa-check-circle" aria-hidden="true"></i>
                    SMTP is configured, so OTP codes can be delivered. Messages are sent from
                    <strong>{{ config('mail.from.address') }}</strong> through
                    <strong>{{ config('mail.mailers.smtp.host') }}</strong>.
                </div>
            @else
                <div class="alert alert-warning">
                    <i class="fa fa-exclamation-triangle" aria-hidden="true"></i>
                    SMTP is not configured yet, so OTP emails cannot be sent. Configure SMTP in
                    <a href="{{ route('admin.settings.mail') }}">Settings &rarr; Mail</a> first.
                </div>
            @endif
        </div>
    </div>

    <form action="{{ route('admin.settings.otp') }}" method="POST">
        @method('PATCH')
        {!! csrf_field() !!}
        <div class="row">
            <div class="col-xs-12">
                <div class="box aeth-auth-provider {{ $enabled ? 'is-enabled' : '' }}" data-otp-card>
                    <div class="box-header with-border aeth-auth-provider__header">
                        <div class="aeth-auth-provider__identity">
                            <span class="aeth-auth-provider__icon" style="--provider-color: var(--aeth-accent-border);">
                                <i class="fa fa-envelope" aria-hidden="true"></i>
                            </span>
                            <div>
                                <h3 class="box-title">Email OTP sign-in</h3>
                                <p class="text-muted no-margin">Allow existing users to sign in with a one-time email code.</p>
                            </div>
                        </div>
                        <div class="aeth-auth-provider__controls">
                            <span class="aeth-auth-badge {{ $enabled ? 'is-active' : 'is-muted' }}" data-otp-status>
                                {{ $enabled ? 'Active' : 'Disabled' }}
                            </span>
                            <label class="aeth-auth-switch" for="auth-email-otp-enabled">
                                <input type="hidden" name="auth:email_otp:enabled" value="0" />
                                <input
                                    type="checkbox"
                                    id="auth-email-otp-enabled"
                                    name="auth:email_otp:enabled"
                                    value="1"
                                    @if(filter_var(old("auth:email_otp:enabled", $enabled ? '1' : '0'), FILTER_VALIDATE_BOOLEAN)) checked @endif
                                    data-otp-toggle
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
                            <div class="form-group col-md-4">
                                <label class="control-label">Code format</label>
                                <p class="text-muted no-margin">
                                    A random 6-digit code is emailed to the account's verified address.
                                </p>
                            </div>
                            <div class="form-group col-md-4">
                                <label class="control-label">Expiry</label>
                                <p class="text-muted no-margin">
                                    Each code is valid for 1 hour from the time it is requested.
                                </p>
                            </div>
                            <div class="form-group col-md-4">
                                <label class="control-label">Single use</label>
                                <p class="text-muted no-margin">
                                    A code can only be used once. While a code is still active, no replacement code is sent.
                                </p>
                            </div>
                        </div>
                        <p class="text-muted no-margin">
                            When enabled, the sign-in screen shows a separate <strong>Login with OTP</strong> option.
                            It does not require or modify any Google, GitHub, or Discord provider configuration.
                        </p>
                    </div>
                    <div class="box-footer">
                        <button type="submit" class="btn btn-sm btn-primary pull-right">
                            Save Email OTP Settings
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
            var toggle = document.querySelector('[data-otp-toggle]');
            var card = document.querySelector('[data-otp-card]');
            var status = document.querySelector('[data-otp-status]');

            if (!toggle || !card || !status) {
                return;
            }

            var sync = function () {
                var enabled = toggle.checked;
                card.classList.toggle('is-enabled', enabled);
                status.classList.remove('is-active', 'is-muted');
                status.classList.add(enabled ? 'is-active' : 'is-muted');
                status.textContent = enabled ? 'Active' : 'Disabled';
            };

            toggle.addEventListener('change', sync);
            sync();
        })();
    </script>
@endsection
