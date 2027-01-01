<?php

namespace Pterodactyl\Http\Requests\Admin\Settings;

use Pterodactyl\Http\Requests\Admin\AdminFormRequest;

class OtpSettingsFormRequest extends AdminFormRequest
{
    /**
     * Return all the rules to apply to this request's data.
     */
    public function rules(): array
    {
        return [
            'auth:email_otp:enabled' => ['required', 'boolean'],
        ];
    }

    /**
     * Determine whether the email OTP sign-in option is being enabled by this request.
     */
    public function otpEnabled(): bool
    {
        return filter_var($this->input('auth:email_otp:enabled', false), FILTER_VALIDATE_BOOLEAN);
    }

    public function attributes(): array
    {
        return [
            'auth:email_otp:enabled' => 'Email OTP sign-in',
        ];
    }
}
