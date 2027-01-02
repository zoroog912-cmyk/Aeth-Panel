<?php

namespace Pterodactyl\Support;

use Throwable;
use Pterodactyl\Models\User;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Notifications\Notification;

class BrandedMail
{
    /**
     * Maximum number of login alert emails that may be sent to a single user
     * within one calendar day.
     */
    public const LOGIN_ALERT_DAILY_LIMIT = 3;

    /**
     * Determine whether outgoing SMTP mail has been configured for this panel.
     */
    public static function smtpConfigured(): bool
    {
        if (config('mail.default') !== 'smtp') {
            return false;
        }

        $host = strtolower(trim((string) config('mail.mailers.smtp.host')));
        $from = strtolower(trim((string) config('mail.from.address')));

        if ($host === '' || !filter_var($from, FILTER_VALIDATE_EMAIL)) {
            return false;
        }

        if (in_array($host, ['smtp.example.com', 'mail.example.com', 'example.com'], true)) {
            return false;
        }

        if (in_array($from, ['hello@example.com', 'no-reply@example.com'], true)) {
            return false;
        }

        if (in_array($host, ['127.0.0.1', 'localhost'], true) && str_ends_with($from, '@example.com')) {
            return false;
        }

        return true;
    }

    /**
     * Queue a notification only when SMTP is configured, never allowing a mail
     * failure to interrupt the authentication flow.
     */
    public static function notify(User $user, Notification $notification): void
    {
        if (!self::smtpConfigured()) {
            return;
        }

        try {
            $user->notify($notification);
        } catch (Throwable $exception) {
            report($exception);
        }
    }

    /**
     * Queue a sign-in alert email at most three times per user per day.
     *
     * OTP codes and welcome emails are intentionally sent through notify()
     * instead so they are never affected by this daily login alert limit.
     */
    public static function notifyLoginAlert(User $user, Notification $notification): void
    {
        if (!self::smtpConfigured()) {
            return;
        }

        $key = sprintf(
            'auth:login-alert:%s:%s',
            $user->getKey(),
            now()->toDateString()
        );

        try {
            if (RateLimiter::tooManyAttempts($key, self::LOGIN_ALERT_DAILY_LIMIT)) {
                return;
            }

            RateLimiter::hit($key, 86400);
        } catch (Throwable $exception) {
            // Never block sign-in if the cache/rate limiter backend is unavailable.
            report($exception);
        }

        self::notify($user, $notification);
    }

    /**
     * Build the branding payload shared by outgoing email templates.
     */
    public static function branding(): array
    {
        $legacyNames = ['', 'pterodactyl', 'pterodactyl panel', 'aethcloud', 'aethcloud panel', 'aeth cloud'];

        $name = trim((string) config('app.name')) ?: 'Krypton Hosting';
        if (in_array(strtolower($name), $legacyNames, true)) {
            $name = 'Krypton Hosting';
        }

        $logo = trim((string) config('profile.logo_url'));
        if ($logo === '') {
            $logo = trim((string) config('profile.default_logo_url', '/images/branding/krypton-hosting-logo.png'));
        }
        $logoUrl = null;
        if ($logo !== '') {
            $logoUrl = preg_match('#^https?://#i', $logo) ? $logo : url($logo);
        }

        $url = rtrim(trim((string) config('app.url')), '/');
        if ($url === '') {
            $url = rtrim(url('/'), '/');
        }

        $fromName = trim((string) config('mail.from.name'));
        if (in_array(strtolower($fromName), $legacyNames, true)) {
            $fromName = $name;
        }

        return [
            'name' => $name,
            'tagline' => trim((string) config('profile.tagline', '')),
            'logoUrl' => $logoUrl,
            'url' => $url,
            'fromName' => $fromName,
            'fromAddress' => trim((string) config('mail.from.address')),
        ];
    }
}
