<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->date('birthday')->nullable()->after('email_verified_at');
            $table->string('sex', 32)->nullable()->after('birthday');
            $table->string('contact_number', 32)->nullable()->after('sex');
            $table->text('address')->nullable()->after('contact_number');
            $table->string('position')->nullable()->after('address');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'birthday',
                'sex',
                'contact_number',
                'address',
                'position',
            ]);
        });
    }
};
