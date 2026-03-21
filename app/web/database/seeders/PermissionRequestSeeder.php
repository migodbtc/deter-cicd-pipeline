<?php

namespace Database\Seeders;

use App\Models\PermissionRequest;
use App\Models\User;
use Illuminate\Database\Seeder;

class PermissionRequestSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $userId = User::query()->value('id');

        $requests = [
            [
                'principal_display_name' => 'Abad, Aarav',
                'principal_user_principal_name' => 'abad.aarav0001@pccnet.edu.ph',
                'requested_role' => 'user',
                'status' => 'pending',
                'birthday' => '2008-05-12',
            'sex' => 'male',
                'contact_number' => '09171234567',
                'address' => 'Quezon City, Metro Manila',
                'source_created_at' => now()->subDays(3),
                'source_updated_at' => now()->subDays(1),
                'requested_by_user_id' => $userId,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'principal_display_name' => 'Abad, Abel',
                'principal_user_principal_name' => 'abad.abel0002@pccnet.edu.ph',
                'requested_role' => 'admin',
                'status' => 'approved',
                'birthday' => '2007-09-01',
                'sex' => 'female',
                'contact_number' => '09981234567',
                'address' => 'Pasig City, Metro Manila',
                'source_created_at' => now()->subDays(5),
                'source_updated_at' => now()->subDays(2),
                'requested_by_user_id' => $userId,
                'approved_by_user_id' => $userId,
                'approved_at' => now()->subDay(),
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($requests as $requestData) {
            PermissionRequest::query()->updateOrCreate(
                [
                    'principal_user_principal_name' => $requestData['principal_user_principal_name'],
                    'requested_role' => $requestData['requested_role'],
                ],
                $requestData
            );
        }
    }
}
