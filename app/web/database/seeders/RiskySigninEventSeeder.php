<?php

namespace Database\Seeders;

use App\Models\CsvArchive;
use App\Models\RiskySigninEvent;
use Illuminate\Database\Seeder;

class RiskySigninEventSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $archiveId = CsvArchive::query()->value('id');

        $events = [
            [
                'csv_archive_id' => $archiveId,
                'user_principal_name' => 'abad.abel0002@pccnet.edu.ph',
                'risk_level' => 'high',
                'risk_event' => 'Impossible travel',
                'location' => 'Singapore',
                'occurred_at' => now()->subDays(1),
                'raw_payload' => ['source' => 'seed'],
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'csv_archive_id' => $archiveId,
                'user_principal_name' => 'abad.adrian0003@pccnet.edu.ph',
                'risk_level' => 'medium',
                'risk_event' => 'Anonymous IP',
                'location' => 'Metro Manila',
                'occurred_at' => now()->subDays(2),
                'raw_payload' => ['source' => 'seed'],
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($events as $event) {
            RiskySigninEvent::query()->updateOrCreate(
                [
                    'user_principal_name' => $event['user_principal_name'],
                    'risk_event' => $event['risk_event'],
                    'occurred_at' => $event['occurred_at'],
                ],
                $event
            );
        }
    }
}
