<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SanitizeOperationRun extends Model
{
    use HasFactory;

    protected $fillable = [
        'operation_type',
        'status',
        'initiated_by_user_id',
        'target_user_principal_name',
        'selected_rules',
        'progress',
        'cancellable_until',
        'started_at',
        'finished_at',
        'telemetry',
        'error_message',
    ];

    protected function casts(): array
    {
        return [
            'selected_rules' => 'array',
            'telemetry' => 'array',
            'cancellable_until' => 'datetime',
            'started_at' => 'datetime',
            'finished_at' => 'datetime',
        ];
    }

    public function initiator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'initiated_by_user_id');
    }
}
