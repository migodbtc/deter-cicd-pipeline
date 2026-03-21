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
        Schema::create('account_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('csv_archive_id')->nullable()->constrained('csv_archives')->nullOnDelete();
            $table->string('display_name')->nullable()->index();
            $table->string('user_principal_name')->nullable()->index();
            $table->string('first_name')->nullable();
            $table->string('last_name')->nullable();
            $table->string('title')->nullable();
            $table->string('department')->nullable();
            $table->text('licenses')->nullable();
            $table->string('password')->nullable();
            $table->string('derived_department_code')->nullable();
            $table->boolean('risk_flag')->default(false);
            $table->boolean('blocked')->default(false);
            $table->boolean('is_duplicate')->default(false);
            $table->json('raw_payload')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('account_records');
    }
};
