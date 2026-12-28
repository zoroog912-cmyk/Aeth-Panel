<?php

use Illuminate\Support\Facades\Route;
use Pterodactyl\Http\Controllers\Base;
use Pterodactyl\Http\Middleware\RequireTwoFactorAuthentication;

Route::get('/', [Base\IndexController::class, 'index'])->name('index')->fallback();
Route::get('/account', [Base\IndexController::class, 'index'])
    ->withoutMiddleware(RequireTwoFactorAuthentication::class)
    ->name('account');

Route::get('/locales/locale.json', Base\LocaleController::class)
    ->withoutMiddleware(['auth', RequireTwoFactorAuthentication::class])
    ->where('namespace', '.*');

Route::get('/servers/status/{uuid}', [Base\IndexController::class, 'index'])
    ->withoutMiddleware([RequireTwoFactorAuthentication::class])
    ->where('uuid', '[0-9a-fA-F-]{36}')
    ->name('server.status');

Route::get('/api/status/{uuid}', Base\ServerStatusController::class)
    ->withoutMiddleware([RequireTwoFactorAuthentication::class])
    ->middleware('throttle:120,1')
    ->where('uuid', '[0-9a-fA-F-]{36}')
    ->name('api.server.status');

Route::get('/{react}', [Base\IndexController::class, 'index'])
    ->where('react', '^(?!(\/)?(api|auth|admin|daemon)).+');
