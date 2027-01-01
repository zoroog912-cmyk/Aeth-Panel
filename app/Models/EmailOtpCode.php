<?php

namespace Pterodactyl\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * Pterodactyl\Models\EmailOtpCode.
 *
 * @property int $id
 * @property string $email
 * @property string $code_hash
 * @property \Illuminate\Support\Carbon $expires_at
 * @property \Illuminate\Support\Carbon|null $used_at
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 */
class EmailOtpCode extends Model
{
    /**
     * The table associated with the model.
     */
    protected $table = 'email_otp_codes';

    /**
     * A list of mass-assignable variables.
     */
    protected $fillable = [
        'email',
        'code_hash',
        'expires_at',
        'used_at',
    ];

    /**
     * Cast values to correct type.
     */
    protected $casts = [
        'expires_at' => 'datetime',
        'used_at' => 'datetime',
    ];
}
