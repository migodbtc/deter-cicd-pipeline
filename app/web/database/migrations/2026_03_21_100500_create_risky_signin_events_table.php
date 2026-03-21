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
        Schema::create('risky_signin_events', function (Blueprint $table) {
            $table->id();
            $table->foreignId('csv_archive_id')->nullable()->constrained('csv_archives')->nullOnDelete();
            $table->string('user_principal_name')->index();
            $table->string('risk_level')->nullable();
            $table->string('risk_event')->nullable();
            $table->string('location')->nullable();
            $table->timestamp('occurred_at')->nullable();
            $table->json('raw_payload')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('risky_signin_events');
    }
};
