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
        Schema::create('sanitize_operation_runs', function (Blueprint $table) {
            $table->id();
            $table->enum('operation_type', ['cleaning', 'reset']);
            $table->enum('status', ['queued', 'running', 'completed', 'cancelled', 'failed'])->default('queued');
            $table->foreignId('initiated_by_user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('target_user_principal_name')->nullable()->index();
            $table->json('selected_rules')->nullable();
            $table->unsignedTinyInteger('progress')->default(0);
            $table->timestamp('cancellable_until')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('finished_at')->nullable();
            $table->json('telemetry')->nullable();
            $table->text('error_message')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sanitize_operation_runs');
    }
};
