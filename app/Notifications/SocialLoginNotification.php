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

class SocialLoginNotification extends Notification implements ShouldQueue
{
    use Queueable;
    use SerializesModels;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public User $user,
        public string $provider,
        public ?string $ipAddress = null,
    ) {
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

        return (new MailMessage())
            ->subject('New sign-in to your ' . $brand['name'] . ' account')
            ->view('emails.social-login', [
                'user' => $this->user,
                'providerName' => SocialProviders::name($this->provider),
                'brand' => $brand,
                'actionUrl' => url('/'),
                'ipAddress' => $this->ipAddress,
                'loginAt' => now()->timezone(config('app.timezone'))->format('M j, Y \a\t g:i A T'),
            ]);
    }
}
