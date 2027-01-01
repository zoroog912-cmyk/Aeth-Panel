<?php

use Illuminate\Support\Facades\Route;
use Pterodactyl\Http\Controllers\Auth;
use Pterodactyl\Support\SocialProviders;

/*
|--------------------------------------------------------------------------
| Authentication Routes
|--------------------------------------------------------------------------
|
| Endpoint: /auth
|
*/

// React renders the combined social sign-up/login screen and the 2FA
// checkpoint for these routes.
Route::get('/login', [Auth\LoginController::class, 'index'])->name('auth.login');
Route::get('/login/checkpoint', [Auth\LoginController::class, 'index'])->name('auth.login-checkpoint.view');

// Legacy password authentication URLs are kept as redirects so old bookmarks
// still land on the social sign-in screen.
Route::get('/register', [Auth\LoginController::class, 'redirectToLogin'])->name('auth.register');
Route::get('/password', [Auth\LoginController::class, 'redirectToLogin'])->name('auth.forgot-password');
Route::get('/password/reset/{token}', [Auth\LoginController::class, 'redirectToLogin'])->name('auth.reset');

// Apply a throttle to authentication action endpoints to slow down manual
// attack spammers. @see \Pterodactyl\Providers\RouteServiceProvider
Route::middleware(['throttle:authentication'])->group(function () {
    // Social sign-in redirect and callback endpoints.
    Route::get('/{provider}/redirect', [Auth\SocialAuthController::class, 'redirect'])
        ->where('provider', implode('|', SocialProviders::ids()))
        ->name('auth.social.redirect');

    Route::get('/{provider}/callback', [Auth\SocialAuthController::class, 'callback'])
        ->where('provider', implode('|', SocialProviders::ids()))
        ->name('auth.social.callback');

    // Two-factor authentication checkpoint for social sign-ins.
    Route::post('/login/checkpoint', Auth\LoginCheckpointController::class)->name('auth.login-checkpoint');

    // Email OTP sign-in endpoints (Login with OTP).
    Route::post('/otp/request', [Auth\EmailOtpController::class, 'request'])->name('auth.otp.request');
    Route::post('/otp/verify', [Auth\EmailOtpController::class, 'verify'])->name('auth.otp.verify');
});

// Remove the guest middleware and apply the authenticated middleware to this endpoint,
// so it cannot be used unless you're already logged in.
Route::post('/logout', [Auth\LoginController::class, 'logout'])
    ->withoutMiddleware('guest')
    ->middleware('auth')
    ->name('auth.logout');

// Catch any other combinations of routes and pass them off to the React component.
Route::fallback([Auth\LoginController::class, 'index']);
