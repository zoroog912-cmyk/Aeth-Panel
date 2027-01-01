@extends('emails.layout')

@section('title', 'Your ' . $brand['name'] . ' sign-in code')

@section('content')
    <h1 style="margin: 0 0 10px; font-size: 25px; line-height: 1.25; letter-spacing: -0.02em; color: #0a1f3d;">Sign-in code requested</h1>
    <p style="margin: 0 0 20px; color: #4b6588; font-size: 15px; line-height: 1.7;">
        Hello {{ $user->name }}, use the code below to sign in to {{ $brand['name'] }}.
    </p>

    <div style="margin: 0 0 22px; text-align: center;">
        <div style="display: inline-block; padding: 16px 26px; border-radius: 14px; background-color: #2563eb; color: #ffffff; font-size: 32px; font-weight: 700; letter-spacing: 10px; line-height: 1;">
            {{ $code }}
        </div>
    </div>

    <p style="margin: 0; padding-top: 18px; border-top: 1px solid #e5eefb; color: #5c7498; font-size: 13px; line-height: 1.65;">
        This code is valid for 1 hour. It can only be used once.
    </p>
@endsection
