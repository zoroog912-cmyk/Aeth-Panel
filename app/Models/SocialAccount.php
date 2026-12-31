<?php

namespace Pterodactyl\Models;

use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Pterodactyl\Models\SocialAccount.
 *
 * @property int $id
 * @property int $user_id
 * @property string $provider
 * @property string $provider_id
 * @property string|null $email
 * @property string|null $name
 * @property string|null $nickname
 * @property string|null $avatar_url
 * @property array|null $metadata
 * @property \Illuminate\Support\Carbon|null $created_at
 * @property \Illuminate\Support\Carbon|null $updated_at
 * @property User $user
 */
class SocialAccount extends Model
{
    /**
     * The table associated with the model.
     */
    protected $table = 'social_accounts';

    /**
     * A list of mass-assignable variables.
     */
    protected $fillable = [
        'user_id',
        'provider',
        'provider_id',
        'email',
        'name',
        'nickname',
        'avatar_url',
        'metadata',
    ];

    /**
     * Cast values to correct type.
     */
    protected $casts = [
        'metadata' => 'array',
    ];

    /**
     * Rules verifying that the data being stored matches the expectations of the database.
     */
    public static array $validationRules = [
        'user_id' => 'required|integer|min:1',
        'provider' => 'required|string|between:1,32',
        'provider_id' => 'required|string|between:1,191',
        'email' => 'nullable|string|between:1,191',
        'name' => 'nullable|string|between:1,191',
        'nickname' => 'nullable|string|between:1,191',
        'avatar_url' => 'nullable|string|max:2048',
        'metadata' => 'nullable|array',
    ];

    /**
     * Get the user that owns this social account.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
