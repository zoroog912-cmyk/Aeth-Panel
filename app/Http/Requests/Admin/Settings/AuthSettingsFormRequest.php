<?php

namespace Pterodactyl\Http\Requests\Admin\Settings;

use Illuminate\Validation\Validator;
use Pterodactyl\Support\SocialProviders;
use Pterodactyl\Http\Requests\Admin\AdminFormRequest;

class AuthSettingsFormRequest extends AdminFormRequest
{
    /**
     * Return all the rules to apply to this request's data.
     */
    public function rules(): array
    {
        $rules = [];

        foreach (SocialProviders::ids() as $provider) {
            $rules["services:$provider:enabled"] = ['required', 'boolean'];
            $rules["services:$provider:client_id"] = ['nullable', 'string', 'max:255'];
            $rules["services:$provider:client_secret"] = ['nullable', 'string', 'max:255'];
        }

        $rules['auth:email_otp:enabled'] = ['required', 'boolean'];

        return $rules;
    }

    /**
     * Ensure at least one provider is enabled and every enabled provider has
     * both a client ID and a client secret.
     */
    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator) {
            $enabledCount = 0;

            foreach (SocialProviders::ids() as $provider) {
                if (!$this->providerEnabled($provider)) {
                    continue;
                }

                $enabledCount++;
                $name = SocialProviders::name($provider);
                $clientId = trim((string) $this->input("services:$provider:client_id", ''));
                $secret = trim((string) $this->input("services:$provider:client_secret", ''));
                $existingSecret = trim((string) config("services:$provider.client_secret", ''));

                if ($clientId === '') {
                    $validator->errors()->add(
                        "services:$provider:client_id",
                        "The {$name} Client ID is required when this provider is enabled."
                    );
                }

                if ($secret === '!e' || ($secret === '' && $existingSecret === '')) {
                    $validator->errors()->add(
                        "services:$provider:client_secret",
                        "The {$name} Client Secret is required when this provider is enabled."
                    );
                }
            }

            if ($enabledCount === 0) {
                $validator->errors()->add('services', 'At least one social authentication provider must be enabled.');
            }
        });
    }

    /**
     * Determine whether the given provider is being enabled by this request.
     */
    public function providerEnabled(string $provider): bool
    {
        return filter_var($this->input("services:$provider:enabled", false), FILTER_VALIDATE_BOOLEAN);
    }

    /**
     * Determine whether the email OTP sign-in option is being enabled by this request.
     */
    public function otpLoginEnabled(): bool
    {
        return filter_var($this->input('auth:email_otp:enabled', false), FILTER_VALIDATE_BOOLEAN);
    }

    /**
     * Keep the existing secret when the secret field is left blank.
     */
    public function normalize(?array $only = null): array
    {
        $values = [];

        foreach (array_keys($this->rules()) as $key) {
            if ($only !== null && !in_array($key, $only, true)) {
                continue;
            }

            $value = $this->input($key);

            if (is_string($value)) {
                $value = trim($value);
            }

            if (str_ends_with($key, ':client_secret') && ($value === null || $value === '')) {
                continue;
            }

            $values[$key] = $value;
        }

        return $values;
    }

    public function attributes(): array
    {
        $attributes = [];

        foreach (SocialProviders::ids() as $provider) {
            $name = SocialProviders::name($provider);
            $attributes["services:$provider:enabled"] = "{$name} enabled";
            $attributes["services:$provider:client_id"] = "{$name} Client ID";
            $attributes["services:$provider:client_secret"] = "{$name} Client Secret";
        }

        $attributes['auth:email_otp:enabled'] = 'Email OTP sign-in';

        return $attributes;
    }
}
