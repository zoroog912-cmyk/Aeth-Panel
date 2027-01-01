@extends('emails.layout')

@section('title', 'Welcome to ' . $brand['name'])
@section('preheader', 'Your ' . $brand['name'] . ' account is ready. Welcome aboard!')

@section('content')
    <div style="text-align: center; margin: 0 0 18px;">
        <span style="display: inline-block; padding: 6px 13px; border-radius: 999px; background-color: #eaf3ff; color: #1d5fd0; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase;">Account created</span>
    </div>

    <h1 style="margin: 0 0 12px; font-size: 27px; line-height: 1.25; letter-spacing: -0.02em; color: #0a1f3d; text-align: center;">Welcome aboard, {{ $user->name }}!</h1>

    <p style="margin: 0 0 16px; color: #4b6588; font-size: 15px; line-height: 1.7; text-align: center;">
        @if($providerName)
            Your {{ $brand['name'] }} account is ready. It was created automatically when you signed in with {{ $providerName }}, and there is no password to remember.
        @else
            Your {{ $brand['name'] }} account is ready. An administrator created it for you, and there is no password to remember.
        @endif
    </p>

    @if($providerName || $emailOtpEnabled)
        <p style="margin: 0 0 24px; color: #4b6588; font-size: 14px; line-height: 1.7; text-align: center;">
            @if($providerName)
                Continue signing in with {{ $providerName }} or any other social provider linked to your verified email address.
            @else
                Sign in with the social provider that matches your verified email address.
            @endif
            @if($emailOtpEnabled)
                You can also request a secure one-time sign-in code by email whenever you need it.
            @endif
        </p>
    @endif

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; margin: 0 0 22px; border-collapse: separate; border-spacing: 0;">
        <tr>
            <td style="padding: 15px 17px; border-radius: 12px; background-color: #f0f7ff; border: 1px solid #d6e6fb;">
                <div style="margin: 0 0 4px; color: #143b82; font-size: 13.5px; font-weight: 700;">You&rsquo;re all set</div>
                <div style="color: #4b6588; font-size: 13px; line-height: 1.6;">Your account is active and ready to use. Here is a quick summary of your new profile.</div>
            </td>
        </tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; margin: 0 0 24px; border-collapse: separate; border-spacing: 0 8px;">
        <tr>
            <td style="padding: 11px 14px; border-radius: 10px; background-color: #f5f9ff; color: #5c7495; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; width: 38%;">Email</td>
            <td style="padding: 11px 14px; border-radius: 10px; background-color: #f5f9ff; color: #10294c; font-size: 14px; font-weight: 600; word-break: break-word;">{{ $user->email }}</td>
        </tr>
        <tr>
            <td style="padding: 11px 14px; border-radius: 10px; background-color: #f5f9ff; color: #5c7495; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em;">Username</td>
            <td style="padding: 11px 14px; border-radius: 10px; background-color: #f5f9ff; color: #10294c; font-size: 14px; font-weight: 600;">{{ $user->username }}</td>
        </tr>
        @if($providerName)
            <tr>
                <td style="padding: 11px 14px; border-radius: 10px; background-color: #f5f9ff; color: #5c7495; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em;">Sign-in method</td>
                <td style="padding: 11px 14px; border-radius: 10px; background-color: #f5f9ff; color: #10294c; font-size: 14px; font-weight: 600;">{{ $providerName }}</td>
            </tr>
        @endif
        <tr>
            <td style="padding: 11px 14px; border-radius: 10px; background-color: #f5f9ff; color: #5c7495; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em;">Created</td>
            <td style="padding: 11px 14px; border-radius: 10px; background-color: #f5f9ff; color: #10294c; font-size: 14px; font-weight: 600;">{{ $createdAt }}</td>
        </tr>
        @if($user->root_admin)
            <tr>
                <td style="padding: 11px 14px; border-radius: 10px; background-color: #eef4ff; color: #1d5fd0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em;">Access</td>
                <td style="padding: 11px 14px; border-radius: 10px; background-color: #eef4ff; color: #143b82; font-size: 14px; font-weight: 700;">Administrator</td>
            </tr>
        @endif
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; margin: 0 0 24px;">
        <tr>
            <td style="padding: 0 0 10px; color: #10294c; font-size: 14px; font-weight: 700;">What you can do now</td>
        </tr>
        <tr>
            <td style="padding: 0 0 8px; color: #4b6588; font-size: 13.5px; line-height: 1.6;">
                <span style="color: #2563eb; font-weight: 700;">&#10003;</span>&nbsp; Open your dashboard and manage your services from one place.
            </td>
        </tr>
        <tr>
            <td style="padding: 0 0 8px; color: #4b6588; font-size: 13.5px; line-height: 1.6;">
                <span style="color: #2563eb; font-weight: 700;">&#10003;</span>&nbsp; Review your account details and keep your email address up to date.
            </td>
        </tr>
        <tr>
            <td style="padding: 0 0 8px; color: #4b6588; font-size: 13.5px; line-height: 1.6;">
                <span style="color: #2563eb; font-weight: 700;">&#10003;</span>&nbsp; Enable two-factor authentication for an extra layer of security.
            </td>
        </tr>
    </table>

    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 auto 22px;">
        <tr>
            <td align="center" bgcolor="#2563eb" style="border-radius: 12px; background-color: #2563eb; background-image: linear-gradient(135deg, #3b82f6 0%, #2563eb 55%, #1d4ed8 100%); box-shadow: 0 14px 24px -14px rgba(37, 99, 235, 0.75);">
                <a href="{{ $actionUrl }}" style="display: inline-block; padding: 14px 28px; color: #ffffff; font-size: 14px; font-weight: 700; letter-spacing: 0.01em; text-decoration: none; border-radius: 12px;">Open your dashboard</a>
            </td>
        </tr>
    </table>

    <p style="margin: 0; padding-top: 18px; border-top: 1px solid #e5eefb; color: #5c7495; font-size: 13px; line-height: 1.65; text-align: center;">
        For your security, never share sign-in codes with anyone.
        If you did not create this account, contact the {{ $brand['name'] }} administrator immediately.
    </p>
@endsection
