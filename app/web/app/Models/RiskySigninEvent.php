<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class RiskySigninEvent extends Model
{
    use HasFactory;

    protected $fillable = [
        'csv_archive_id',
        'user_principal_name',
        'risk_level',
        'risk_event',
        'location',
        'occurred_at',
        'raw_payload',
    ];

    protected function casts(): array
    {
        return [
            'occurred_at' => 'datetime',
            'raw_payload' => 'array',
        ];
    }

    public function csvArchive(): BelongsTo
    {
        return $this->belongsTo(CsvArchive::class);
    }
}
