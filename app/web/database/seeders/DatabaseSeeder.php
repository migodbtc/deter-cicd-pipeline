<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $masterEmail = (string) env('APP_MASTER_ACCOUNT', 'master@pccnet.edu.ph');
        $masterPassword = (string) env('APP_MASTER_PASSWORD', 'ChangeMe#1234');

        User::query()->updateOrCreate(
            ['email' => $masterEmail],
            [
                'name' => 'True Migo Gennesaret',
                'password' => Hash::make($masterPassword),
                'role' => 'superadmin',
                'email_verified_at' => now(),
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        $this->call([
            CsvArchiveSeeder::class,
            AccountRecordSeeder::class,
            PermissionRequestSeeder::class,
            SanitizeOperationRunSeeder::class,
            RiskySigninEventSeeder::class,
        ]);
    }
}
