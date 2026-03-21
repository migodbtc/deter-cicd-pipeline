<?php

namespace Database\Seeders;

use App\Models\SanitizeOperationRun;
use App\Models\User;
use Illuminate\Database\Seeder;

class SanitizeOperationRunSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $userId = User::query()->value('id');

        $runs = [
            [
                'operation_type' => 'cleaning',
                'status' => 'completed',
                'initiated_by_user_id' => $userId,
                'selected_rules' => ['nameCasing', 'departmentNormalization', 'licenseSplitSort'],
                'progress' => 100,
                'cancellable_until' => now()->subMinutes(5),
                'started_at' => now()->subMinutes(6),
                'finished_at' => now()->subMinutes(2),
                'telemetry' => ['updatedRows' => 341],
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'operation_type' => 'reset',
                'status' => 'running',
                'initiated_by_user_id' => $userId,
                'target_user_principal_name' => 'abad.aarav0001@pccnet.edu.ph',
                'selected_rules' => ['notifyOwner' => true, 'forceSignout' => false],
                'progress' => 42,
                'cancellable_until' => now()->addSeconds(3),
                'started_at' => now()->subSeconds(2),
                'telemetry' => ['stepsCompleted' => 2],
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($runs as $run) {
            SanitizeOperationRun::query()->updateOrCreate(
                [
                    'operation_type' => $run['operation_type'],
                    'target_user_principal_name' => $run['target_user_principal_name'] ?? null,
                ],
                $run
            );
        }
    }
}
