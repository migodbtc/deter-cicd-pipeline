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

        $firstNames = [
            'Aarav', 'Abel', 'Adrian', 'Aileen', 'Aira', 'Albert', 'Alexa', 'Aliyah', 'Amiel', 'Andre',
            'Angela', 'Anika', 'Bea', 'Ben', 'Bianca', 'Bryan', 'Carla', 'Carlos', 'Celine', 'Chloe',
            'Daniel', 'Dianne', 'Ethan', 'Faith', 'Gabriel', 'Hannah', 'Isabel', 'Jacob', 'Jasmine', 'Kevin',
            'Lance', 'Leah', 'Marco', 'Nadia', 'Noel', 'Olivia', 'Paolo', 'Quinn', 'Rafael', 'Sofia',
            'Tristan', 'Uriel', 'Vera', 'Warren', 'Xander', 'Yna', 'Zach',
        ];

        $lastNames = [
            'Abad', 'Acosta', 'Alvarez', 'Andres', 'Aquino', 'Bautista', 'Cruz', 'De Vera', 'Dela Cruz',
            'Domingo', 'Fernandez', 'Garcia', 'Gomez', 'Hernandez', 'Lopez', 'Mendoza', 'Morales', 'Navarro',
            'Ortega', 'Perez', 'Reyes', 'Rivera', 'Ramos', 'Santos', 'Torres', 'Valdez', 'Villanueva',
        ];

        $departments = [
            ['name' => 'College Department', 'code' => 'COL'],
            ['name' => 'Senior High School', 'code' => 'SHS'],
            ['name' => 'Junior High School', 'code' => 'JHS'],
            ['name' => 'Grade School', 'code' => 'GS'],
        ];

        $titles = ['Student', 'Faculty', 'Staff'];
        $licenses = [
            'Office 365 A1 for students',
            'Office 365 A3 for students use benefit',
            'Office 365 A3 for faculty',
            'Office 365 A1 for faculty',
            'Power Apps + Power Automate',
        ];

        for ($i = 0; $i < 420; $i++) {
            $firstName = $firstNames[$i % count($firstNames)];
            $lastName = $lastNames[$i % count($lastNames)];
            $department = $departments[$i % count($departments)];
            $title = $titles[$i % count($titles)];
            $license = $licenses[$i % count($licenses)];

            $displayName = "{$lastName}, {$firstName}";
            $localPart = strtolower(str_replace(' ', '', "{$lastName}.{$firstName}")).str_pad((string) ($i + 10), 4, '0', STR_PAD_LEFT);
            $userPrincipalName = "{$localPart}@pccnet.edu.ph";

            $records[] = [
                'csv_archive_id' => $archiveId,
                'display_name' => $displayName,
                'user_principal_name' => $userPrincipalName,
                'first_name' => $firstName,
                'last_name' => $lastName,
                'title' => $i % 29 === 0 ? null : $title,
                'department' => $department['name'],
                'licenses' => $license,
                'password' => 'SCHOOLNAME@#2026!',
                'derived_department_code' => $department['code'],
                'risk_flag' => $i % 17 === 0,
                'blocked' => $i % 53 === 0,
                'is_duplicate' => $i % 37 === 0,
                'raw_payload' => [
                    'source' => 'seed',
                    'batch' => 'extended',
                    'index' => $i,
                ],
                'created_at' => now()->subMinutes($i),
                'updated_at' => now()->subMinutes($i),
            ];
        }

        foreach ($records as $record) {
            AccountRecord::query()->updateOrCreate(
                [
                    'csv_archive_id' => $record['csv_archive_id'],
                    'user_principal_name' => $record['user_principal_name'],
                ],
                $record
            );
        }
    }
}
