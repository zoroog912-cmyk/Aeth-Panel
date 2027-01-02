<?php

namespace Pterodactyl\Notifications;

use Pterodactyl\Models\User;
use Pterodactyl\Support\BrandedMail;
use Illuminate\Notifications\Notification;
use Illuminate\Notifications\Messages\MailMessage;

class MailTested extends Notification
{
    public function __construct(private User $user)
    {
    }

    public function via(): array
    {
        return ['mail'];
    }

    public function toMail(): MailMessage
    {
        $brand = BrandedMail::branding();

        return (new MailMessage())
            ->subject($brand['name'] . ' Test Message')
            ->greeting('Hello ' . $this->user->name . '!')
            ->line('This is a test of the ' . $brand['name'] . ' mail system. You\'re good to go!');
    }
}
