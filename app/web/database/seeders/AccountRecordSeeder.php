<?php

namespace Database\Seeders;

use App\Models\AccountRecord;
use App\Models\CsvArchive;
use Illuminate\Database\Seeder;

class AccountRecordSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $archiveId = CsvArchive::query()->value('id');

        if (! $archiveId) {
            return;
        }

        $records = [
            [
                'csv_archive_id' => $archiveId,
                'display_name' => 'Abad, Aarav',
                'user_principal_name' => 'abad.aarav0001@pccnet.edu.ph',
                'first_name' => 'Aarav',
                'last_name' => 'Abad',
                'title' => 'Student',
                'department' => 'College Department',
                'licenses' => 'Office 365 A1 for students',
                'password' => 'SCHOOLNAME@#2026!',
                'derived_department_code' => 'COL',
                'risk_flag' => false,
                'blocked' => false,
                'is_duplicate' => false,
                'raw_payload' => ['source' => 'seed'],
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'csv_archive_id' => $archiveId,
                'display_name' => 'Abad, Abel',
                'user_principal_name' => 'abad.abel0002@pccnet.edu.ph',
                'first_name' => 'Abel',
                'last_name' => 'Abad',
                'title' => 'Student',
                'department' => 'College Department',
                'licenses' => 'Office 365 A3 for students use benefit',
                'password' => 'SCHOOLNAME@#2026!',
                'derived_department_code' => 'COL',
                'risk_flag' => true,
                'blocked' => false,
                'is_duplicate' => false,
                'raw_payload' => ['source' => 'seed'],
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'csv_archive_id' => $archiveId,
                'display_name' => 'Abad, Adrian',
                'user_principal_name' => 'abad.adrian0003@pccnet.edu.ph',
                'first_name' => 'Adrian',
                'last_name' => 'Abad',
                'title' => null,
                'department' => 'Senior High School',
                'licenses' => 'Office 365 A3 for students use benefit',
                'password' => 'SCHOOLNAME@#2026!',
                'derived_department_code' => 'SHS',
                'risk_flag' => false,
                'blocked' => false,
                'is_duplicate' => true,
                'raw_payload' => ['source' => 'seed'],
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($records as $record) {
            AccountRecord::query()->create($record);
        }
    }
}
