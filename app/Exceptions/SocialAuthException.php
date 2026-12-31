<?php

namespace Pterodactyl\Exceptions;

use RuntimeException;

class SocialAuthException extends RuntimeException
{
    /**
     * SocialAuthException constructor.
     */
    public function __construct(public string $errorCode, string $message = '', ?\Throwable $previous = null)
    {
        parent::__construct($message ?: $errorCode, 0, $previous);
    }
}
