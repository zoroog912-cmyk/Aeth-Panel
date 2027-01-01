<?php

namespace Pterodactyl\Notifications;

use Pterodactyl\Models\User;
use Illuminate\Bus\Queueable;
use Pterodactyl\Support\BrandedMail;
use Illuminate\Queue\SerializesModels;
use Illuminate\Notifications\Notification;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;

class EmailOtp extends Notification implements ShouldQueue
{
    use Queueable;
    use SerializesModels;

    /**
     * Create a new notification instance.
     */
    public function __construct(public User $user, public string $code)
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

        return (new MailMessage())
            ->subject('Your ' . $brand['name'] . ' sign-in code')
            ->view('emails.email-otp', [
                'user' => $this->user,
                'code' => $this->code,
                'brand' => $brand,
            ]);
    }
}
