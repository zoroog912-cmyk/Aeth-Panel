<?php

namespace Pterodactyl\Http\Controllers\Auth;

use Illuminate\Support\Str;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Auth\AuthManager;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Event;
use Pterodactyl\Facades\Activity;
use Pterodactyl\Support\BrandedMail;
use Pterodactyl\Support\SocialProviders;
use Illuminate\Auth\Events\Failed;
use Pterodactyl\Events\Auth\DirectLogin;
use Pterodactyl\Http\Controllers\Controller;
use Pterodactyl\Notifications\AccountCreated;
use Pterodactyl\Exceptions\SocialAuthException;
use Pterodactyl\Services\Auth\SocialAccountService;
use Pterodactyl\Notifications\SocialLoginNotification;

class SocialAuthController extends Controller
{
    public function __construct(
        private SocialAccountService $accounts,
        private AuthManager $auth,
    ) {
    }

    /**
     * Redirect the browser to the selected OAuth provider.
     */
    public function redirect(Request $request, string $provider): RedirectResponse
    {
        if (!SocialProviders::isValid($provider)) {
            abort(404);
        }

        if (!SocialProviders::isActive($provider)) {
            return $this->errorRedirect('provider_disabled');
        }

        try {
            return SocialProviders::driver($provider)->redirect();
        } catch (\Throwable $exception) {
            report($exception);
            Event::dispatch(new Failed('auth', null, [
                'provider' => $provider,
                'reason' => 'provider_unavailable',
            ]));

            return $this->errorRedirect('provider_unavailable');
        }
    }

    /**
     * Handle the OAuth callback, resolve or create the local account and sign
     * the user in (or continue to the 2FA checkpoint).
     */
    public function callback(Request $request, string $provider): RedirectResponse
    {
        if (!SocialProviders::isValid($provider)) {
            abort(404);
        }

        if (!SocialProviders::isActive($provider)) {
            return $this->errorRedirect('provider_disabled');
        }

        if ($request->filled('error')) {
            $reason = $request->input('error') === 'access_denied' ? 'access_denied' : 'oauth_failed';
            Event::dispatch(new Failed('auth', null, [
                'provider' => $provider,
                'reason' => $reason,
            ]));

            return $this->errorRedirect($reason);
        }

        if (!$request->filled('code')) {
            Event::dispatch(new Failed('auth', null, [
                'provider' => $provider,
                'reason' => 'oauth_failed',
            ]));

            return $this->errorRedirect('oauth_failed');
        }

        try {
            $socialUser = SocialProviders::driver($provider)->user();
            $result = $this->accounts->resolve($provider, $socialUser);
            $user = $result['user'];

            if ($result['linked']) {
                Activity::event('user:social.link')
                    ->withRequestMetadata()
                    ->subject($user)
                    ->property(['provider' => $provider])
                    ->log();
            }

            if ($result['created']) {
                BrandedMail::notify($user, new AccountCreated($user, $provider));
            } else {
                BrandedMail::notifyLoginAlert($user, new SocialLoginNotification($user, $provider, $request->ip()));
            }

            if ($user->use_totp) {
                Activity::event('auth:checkpoint')
                    ->withRequestMetadata()
                    ->subject($user)
                    ->log();

                $token = Str::random(64);
                $request->session()->put('auth_confirmation_token', [
                    'user_id' => $user->id,
                    'token_value' => $token,
                    'expires_at' => CarbonImmutable::now()->addMinutes(5),
                ]);

                return redirect()->to('/auth/login/checkpoint?token=' . urlencode($token));
            }

            $request->session()->remove('auth_confirmation_token');
            $request->session()->regenerate();

            $this->auth->guard()->login($user, true);

            Event::dispatch(new DirectLogin($user, true));

            return redirect()->intended('/');
        } catch (SocialAuthException $exception) {
            Event::dispatch(new Failed('auth', null, [
                'provider' => $provider,
                'reason' => $exception->errorCode,
            ]));

            return $this->errorRedirect($exception->errorCode);
        } catch (\Throwable $exception) {
            report($exception);
            Event::dispatch(new Failed('auth', null, [
                'provider' => $provider,
                'reason' => 'oauth_failed',
            ]));

            return $this->errorRedirect('oauth_failed');
        }
    }

    /**
     * Build a safe login redirect carrying a controlled error code.
     */
    private function errorRedirect(string $code): RedirectResponse
    {
        return redirect()->to('/auth/login?auth_error=' . urlencode($code));
    }
}
