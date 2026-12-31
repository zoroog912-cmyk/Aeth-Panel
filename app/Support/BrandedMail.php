<?php

namespace Pterodactyl\Support;

use Throwable;
use Pterodactyl\Models\User;
use Illuminate\Notifications\Notification;

class BrandedMail
{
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
     * Build the branding payload shared by outgoing email templates.
     */
    public static function branding(): array
    {
        $name = trim((string) config('app.name')) ?: 'AethCloud';
        if ($name === 'Pterodactyl') {
            $name = 'AethCloud';
        }

        $logo = trim((string) config('profile.logo_url'));
        $logoUrl = null;
        if ($logo !== '') {
            $logoUrl = preg_match('#^https?://#i', $logo) ? $logo : url($logo);
        }

        $url = rtrim(trim((string) config('app.url')), '/');
        if ($url === '') {
            $url = rtrim(url('/'), '/');
        }

        return [
            'name' => $name,
            'tagline' => trim((string) config('profile.tagline', '')),
            'logoUrl' => $logoUrl,
            'url' => $url,
            'fromName' => trim((string) config('mail.from.name')) ?: $name,
            'fromAddress' => trim((string) config('mail.from.address')),
        ];
    }
}
