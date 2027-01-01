<?php

namespace Pterodactyl\Http\Controllers\Auth;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Auth\AuthManager;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Carbon\CarbonImmutable;
use Pterodactyl\Models\EmailOtpCode;
use Pterodactyl\Models\User;
use Pterodactyl\Support\BrandedMail;
use Pterodactyl\Notifications\EmailOtp as EmailOtpNotification;
use Pterodactyl\Events\Auth\DirectLogin;
use Pterodactyl\Http\Controllers\Controller;

class EmailOtpController extends Controller
{
    /**
     * EmailOtpController constructor.
     */
    public function __construct(private AuthManager $auth)
    {
    }

    /**
     * Request (or reuse) a 6-digit sign-in code for the given email.
     *
     * The code is emailed to the account's address and is valid for one
     * hour. A new code is never sent while a valid code exists for the
     * same email.
     */
    public function request(Request $request): JsonResponse
    {
        if (!self::featureEnabled()) {
            return $this->error('otp_disabled', 'Email OTP sign-in is not enabled.');
        }

        $email = $request->input('email', '');
        if (!is_string($email)) {
            $email = '';
        }

        $email = trim($email);

        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->error('invalid_email', 'Please enter a valid email address.');
        }

        $user = $this->findUser($email);

        if ($user === null) {
            return $this->error('account_missing', "This account doesn't exist.");
        }

        if (!BrandedMail::smtpConfigured()) {
            return $this->error('smtp_not_configured', 'Email OTP sign-in requires SMTP to be configured.');
        }

        $normalized = strtolower(trim($user->email));

        $existing = EmailOtpCode::query()->where('email', $normalized)->first();

        if ($existing !== null && $existing->expires_at->isFuture()) {
            // A valid code is already pending for this email; do not send another.
            return $this->success(['complete' => true, 'already_sent' => true]);
        }

        $code = $this->generateCode();

        // Reuse the existing row (if any) so the unique email constraint holds.
        if ($existing !== null) {
            $existing->code_hash = Hash::make($code);
            $existing->expires_at = now()->addHours(1);
            $existing->used_at = null;
            $existing->save();
        } else {
            $otp = new EmailOtpCode();
            $otp->email = $normalized;
            $otp->code_hash = Hash::make($code);
            $otp->expires_at = now()->addHours(1);
            $otp->used_at = null;
            $otp->save();
        }

        BrandedMail::notify($user, new EmailOtpNotification($user, $code));

        return $this->success(['complete' => true, 'already_sent' => false]);
    }

    /**
     * Verify a 6-digit sign-in code and sign the matching user in.
     */
    public function verify(Request $request): JsonResponse
    {
        if (!self::featureEnabled()) {
            return $this->error('otp_disabled', 'Email OTP sign-in is not enabled.');
        }

        $email = $request->input('email', '');
        if (!is_string($email)) {
            $email = '';
        }

        $code = $request->input('code', '');
        if (!is_string($code)) {
            $code = '';
        }

        $email = trim($email);
        $code = trim($code);

        if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->error('invalid_email', 'Please enter a valid email address.');
        }

        if (!preg_match('/^\d{6}$/', $code)) {
            return $this->error('otp_invalid', 'Please enter the 6-digit code from your email.');
        }

        $user = $this->findUser($email);

        if ($user === null) {
            return $this->error('account_missing', "This account doesn't exist.");
        }

        $normalized = strtolower(trim($user->email));

        $otp = EmailOtpCode::query()->where('email', $normalized)->first();

        if (
            $otp === null
            || $otp->used_at !== null
            || $otp->expires_at->isPast()
            || !Hash::check($code, $otp->code_hash)
        ) {
            return $this->error('otp_invalid', 'The code is invalid, expired, or has already been used.');
        }

        // The code is single use.
        $otp->used_at = now();
        $otp->save();

        if ($user->use_totp) {
            $token = Str::random(64);

            $request->session()->put('auth_confirmation_token', [
                'user_id' => $user->id,
                'token_value' => $token,
                'expires_at' => CarbonImmutable::now()->addMinutes(5),
            ]);

            return response()->json(['data' => [
                'complete' => false,
                'intended' => '/auth/login/checkpoint',
                'confirmationToken' => $token,
            ]]);
        }

        $request->session()->remove('auth_confirmation_token');
        $request->session()->regenerate();

        $this->auth->guard()->login($user, true);
        Event::dispatch(new DirectLogin($user, true));

        return response()->json(['data' => [
            'complete' => true,
            'intended' => '/',
            'user' => $user->toVueObject(),
        ]]);
    }

    /**
     * Find a user account by email (case-insensitive).
     */
    private function findUser(string $email): ?User
    {
        $normalized = strtolower(trim($email));

        return User::query()
            ->whereRaw('LOWER(email) = ?', [$normalized])
            ->first();
    }

    /**
     * Generate a random 6-digit code.
     */
    private function generateCode(): string
    {
        return str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
    }

    /**
     * Whether the email OTP sign-in feature has been enabled.
     */
    private static function featureEnabled(): bool
    {
        return filter_var(config('auth.email_otp.enabled', false), FILTER_VALIDATE_BOOLEAN);
    }

    /**
     * Build a success JSON response.
     */
    private function success(array $data): JsonResponse
    {
        return response()->json(['data' => $data]);
    }

    /**
     * Build an error JSON response.
     */
    private function error(string $code, string $message): JsonResponse
    {
        return response()->json(['data' => [
            'complete' => false,
            'error' => $code,
            'message' => $message,
        ]]);
    }
}
