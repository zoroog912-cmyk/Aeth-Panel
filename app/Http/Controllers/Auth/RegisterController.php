<?php

namespace Pterodactyl\Http\Controllers\Auth;

use Illuminate\Http\JsonResponse;
use Pterodactyl\Services\Users\UserCreationService;
use Pterodactyl\Http\Requests\Auth\RegisterRequest;

class RegisterController extends AbstractLoginController
{
    /**
     * RegisterController constructor.
     */
    public function __construct(private UserCreationService $creationService)
    {
        parent::__construct();
    }

    /**
     * Create a new user account and sign the user in.
     *
     * @throws \Exception
     * @throws \Pterodactyl\Exceptions\Model\DataValidationException
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = $this->creationService->handle([
            'username' => $request->input('username'),
            'email' => $request->input('email'),
            'name_first' => $request->input('first_name'),
            'name_last' => $request->input('last_name'),
            'password' => $request->input('password'),
            'root_admin' => false,
        ], false);

        return $this->sendLoginResponse($user, $request);
    }
}
