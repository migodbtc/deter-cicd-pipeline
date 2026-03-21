<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AccountRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'csv_archive_id',
        'display_name',
        'user_principal_name',
        'first_name',
        'last_name',
        'title',
        'department',
        'licenses',
        'password',
        'derived_department_code',
        'risk_flag',
        'blocked',
        'is_duplicate',
        'raw_payload',
    ];

    protected function casts(): array
    {
        return [
            'risk_flag' => 'boolean',
            'blocked' => 'boolean',
            'is_duplicate' => 'boolean',
            'raw_payload' => 'array',
        ];
    }

    public function csvArchive(): BelongsTo
    {
        return $this->belongsTo(CsvArchive::class);
    }
}
