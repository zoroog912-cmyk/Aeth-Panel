<?php

namespace Pterodactyl\Http\Controllers\Auth;

use Illuminate\Http\RedirectResponse;
use Illuminate\Contracts\View\View;
use Pterodactyl\Http\Controllers\Controller;

class LoginController extends Controller
{
    /**
     * Handle all incoming GET requests for the authentication routes and render the
     * base authentication view component. React will take over at this point and
     * render the social sign-up/login screen or 2FA checkpoint.
     */
    public function index(): View
    {
        return view('templates/auth.core');
    }

    /**
     * Send visitors hitting legacy password authentication URLs to the social login.
     */
    public function redirectToLogin(): RedirectResponse
    {
        return redirect()->route('auth.login');
    }

    /**
     * Log the user out of the panel and invalidate their session.
     */
    public function logout(): RedirectResponse
    {
        auth()->guard()->logout();
        request()->session()->invalidate();
        request()->session()->regenerateToken();

        return redirect()->route('auth.login');
    }
}
