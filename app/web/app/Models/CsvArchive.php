<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CsvArchive extends Model
{
    use HasFactory;

    protected $fillable = [
        'uploaded_by_user_id',
        'file_name',
        'file_hash',
        'file_size_bytes',
        'row_count',
        'header_columns',
        'validation_status',
        'validation_notes',
        'storage_path',
        'imported_at',
        'exported_at',
    ];

    protected function casts(): array
    {
        return [
            'header_columns' => 'array',
            'imported_at' => 'datetime',
            'exported_at' => 'datetime',
        ];
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by_user_id');
    }

    public function accountRecords(): HasMany
    {
        return $this->hasMany(AccountRecord::class);
    }

    public function riskySigninEvents(): HasMany
    {
        return $this->hasMany(RiskySigninEvent::class);
    }
}
