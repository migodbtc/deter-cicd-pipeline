<?php

namespace Database\Seeders;

use App\Models\CsvArchive;
use App\Models\User;
use Illuminate\Database\Seeder;

class CsvArchiveSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $userId = User::query()->value('id');

        $fileName = 'pccnet-users-2026-03-21.csv';
        $fileHash = hash('sha256', $fileName);

        CsvArchive::query()->updateOrCreate(
            ['file_hash' => $fileHash],
            [
                'uploaded_by_user_id' => $userId,
                'file_name' => $fileName,
                'file_size_bytes' => 2_456_123,
                'row_count' => 2134,
                'header_columns' => [
                    'Display name',
                    'User principal name',
                    'First name',
                    'Last name',
                    'Title',
                    'Department',
                    'Licenses',
                    'Password',
                ],
                'validation_status' => 'accepted',
                'validation_notes' => 'Headers valid against required schema.',
                'storage_path' => 'archives/pccnet-users-2026-03-21.csv',
                'imported_at' => now()->subHour(),
            ]
        );
    }
}
