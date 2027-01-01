<?php

namespace Pterodactyl\Notifications;

use Pterodactyl\Models\User;
use Illuminate\Bus\Queueable;
use Pterodactyl\Support\BrandedMail;
use Pterodactyl\Support\SocialProviders;
use Illuminate\Queue\SerializesModels;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;

class AccountCreated extends Notification implements ShouldQueue
{
    use Queueable;
    use SerializesModels;

    /**
     * Create a new notification instance.
     */
    public function __construct(public User $user, public ?string $provider = null)
    {
    }

    /**
     * Get the notification's delivery channels.
     */
    public function via(): array
    {
        return BrandedMail::smtpConfigured() ? ['mail'] : [];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(): MailMessage
    {
        $brand = BrandedMail::branding();
        $providerName = $this->provider ? SocialProviders::name($this->provider) : null;

        return (new MailMessage())
            ->subject('Welcome to ' . $brand['name'] . ' — your account is ready')
            ->view('emails.account-created', [
                'user' => $this->user,
                'providerName' => $providerName,
                'brand' => $brand,
                'actionUrl' => url('/'),
                'emailOtpEnabled' => filter_var(config('auth.email_otp.enabled', false), FILTER_VALIDATE_BOOLEAN),
                'createdAt' => $this->user->created_at
                    ? $this->user->created_at->timezone(config('app.timezone'))->format('M j, Y \a\t g:i A T')
                    : now()->timezone(config('app.timezone'))->format('M j, Y \a\t g:i A T'),
            ]);
    }
}
