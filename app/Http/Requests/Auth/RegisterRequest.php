<?php

namespace Pterodactyl\Http\Requests\Auth;

use Pterodactyl\Rules\Username;
use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Normalize user input before validating it.
     */
    protected function prepareForValidation()
    {
        if (is_string($this->input('username'))) {
            $this->merge(['username' => mb_strtolower(trim($this->input('username')))]);
        }

        if (is_string($this->input('email'))) {
            $this->merge(['email' => mb_strtolower(trim($this->input('email')))]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     */
    public function rules(): array
    {
        return [
            'username' => ['required', 'string', 'between:3,191', 'unique:users,username', new Username()],
            'email' => ['required', 'string', 'email:strict', 'between:1,191', 'unique:users,email'],
            'first_name' => ['required', 'string', 'between:1,191'],
            'last_name' => ['required', 'string', 'between:1,191'],
            'password' => ['required', 'string', 'min:8', 'max:191', 'confirmed'],
        ];
    }

    /**
     * Get custom attribute names for validator errors.
     */
    public function attributes(): array
    {
        return [
            'first_name' => 'first name',
            'last_name' => 'last name',
            'password' => 'password',
        ];
    }
}
