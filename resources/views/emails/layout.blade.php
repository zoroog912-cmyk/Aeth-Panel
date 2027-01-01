<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="x-apple-disable-message-reformatting">
    <title>@yield('title', $brand['name'])</title>
</head>
<body style="margin: 0; padding: 0; width: 100%; background-color: #eef5ff; color: #10294c; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;">
    @hasSection('preheader')
        <div style="display: none; max-height: 0; overflow: hidden; mso-hide: all; font-size: 1px; line-height: 1px; color: #eef5ff; opacity: 0;">
            @yield('preheader')
        </div>
    @endif
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef5ff" style="width: 100%; background-color: #eef5ff;">
        <tr>
            <td align="center" style="padding: 34px 14px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; max-width: 600px;">
                    <tr>
                        <td align="center" style="padding: 0 8px 22px;">
                            @if(!empty($brand['logoUrl']))
                                <img src="{{ $brand['logoUrl'] }}" alt="{{ $brand['name'] }}" width="56" height="56" style="display: block; width: 56px; height: 56px; margin: 0 auto 12px; border-radius: 16px; object-fit: contain; background-color: #ffffff; border: 1px solid #d9e7fb;">
                            @endif
                            <div style="font-size: 24px; font-weight: 700; letter-spacing: -0.02em; color: #0a1f3d;">{{ $brand['name'] }}</div>
                            @if(!empty($brand['tagline']))
                                <div style="margin-top: 5px; font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #4b6fa5;">{{ $brand['tagline'] }}</div>
                            @endif
                        </td>
                    </tr>
                    <tr>
                        <td style="background-color: #ffffff; border: 1px solid #d8e5f8; border-top: 4px solid #2563eb; border-radius: 18px; padding: 36px 34px 32px; box-shadow: 0 20px 50px -30px rgba(15, 35, 75, 0.35);">
                            @yield('content')
                        </td>
                    </tr>
                    <tr>
                        <td align="center" style="padding: 20px 14px 4px; color: #5d7698; font-size: 12px; line-height: 1.65;">
                            <div style="margin-bottom: 6px;">
                                <a href="{{ $brand['url'] }}" style="color: #1d5fd0; font-weight: 600; text-decoration: none;">{{ $brand['url'] }}</a>
                            </div>
                            <div>This is an automated message from {{ $brand['name'] }}. Please do not reply directly to this email.</div>
                            <div style="margin-top: 6px;">&copy; {{ date('Y') }} {{ $brand['name'] }}. All rights reserved.</div>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
