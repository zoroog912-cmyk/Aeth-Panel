@extends('emails.layout')

@section('title', 'Welcome to ' . $brand['name'])

@section('content')
    <h1 style="margin: 0 0 10px; font-size: 25px; line-height: 1.25; letter-spacing: -0.02em; color: #0a1f3d;">Welcome to {{ $brand['name'] }}, {{ $user->name }}!</h1>
    <p style="margin: 0 0 20px; color: #4b6588; font-size: 15px; line-height: 1.7;">
        @if($providerName)
            Your account was created automatically when you signed in with {{ $providerName }}. There is no password to remember &mdash; continue using any enabled social provider linked to your verified email.
        @else
            An account has been created for you on {{ $brand['name'] }}. Sign in with the social provider that matches your verified email address.
        @endif
    </p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; margin: 0 0 22px; border-collapse: separate; border-spacing: 0 8px;">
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

    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin: 0 0 20px;">
        <tr>
            <td align="center" style="border-radius: 12px; background-color: #2563eb;">
                <a href="{{ $actionUrl }}" style="display: inline-block; padding: 13px 24px; color: #ffffff; font-size: 14px; font-weight: 700; text-decoration: none; border-radius: 12px;">Open {{ $brand['name'] }}</a>
            </td>
        </tr>
    </table>

    <p style="margin: 0; padding-top: 18px; border-top: 1px solid #e5eefb; color: #5c7495; font-size: 13px; line-height: 1.65;">
        If you did not create this account, contact the {{ $brand['name'] }} administrator immediately.
    </p>
@endsection
