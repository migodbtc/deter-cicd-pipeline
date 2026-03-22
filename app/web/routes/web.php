<?php

use App\Http\Controllers\Dash\DashDataController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dash/dashboard')->name('dashboard');
    Route::inertia('dash/accounts', 'dash/accounts')->name('dash.accounts');
    Route::inertia('dash/sanitize', 'dash/sanitize')->name('dash.sanitize');
    Route::inertia('dash/migrate', 'dash/migrate')->name('dash.migrate');

    Route::middleware('superadmin')->group(function () {
        Route::inertia('dash/permissions', 'dash/permissions')->name('dash.permissions');
    });

    Route::prefix('dash/data')->name('dash.data.')->group(function () {
        Route::get('csv-schema', [DashDataController::class, 'csvSchema'])->name('csv-schema');
        Route::get('analytics-summary', [DashDataController::class, 'analyticsSummary'])->name('analytics-summary');
        Route::get('accounts', [DashDataController::class, 'accounts'])->name('accounts');
        Route::get('archives', [DashDataController::class, 'archives'])->name('archives');
        Route::get('archives/export', [DashDataController::class, 'exportArchive'])->name('archives.export');
        Route::get('sanitize-runs', [DashDataController::class, 'sanitizeRuns'])->name('sanitize-runs');
        Route::get('risky-signins', [DashDataController::class, 'riskySignins'])->name('risky-signins');
        Route::post('archives/import', [DashDataController::class, 'importArchive'])->name('archives.import');
        Route::post('reset', [DashDataController::class, 'resetMigrateData'])->name('reset');
        Route::post('sanitize-runs/cleaning/start', [DashDataController::class, 'startCleaningRun'])->name('sanitize-runs.cleaning.start');
        Route::patch('sanitize-runs/{sanitizeOperationRun}/cleaning/complete', [DashDataController::class, 'completeCleaningRun'])
            ->name('sanitize-runs.cleaning.complete');
        Route::patch('sanitize-runs/{sanitizeOperationRun}/cleaning/cancel', [DashDataController::class, 'cancelCleaningRun'])
            ->name('sanitize-runs.cleaning.cancel');
        Route::middleware('superadmin')->group(function () {
            Route::get('permissions', [DashDataController::class, 'permissions'])->name('permissions');
            Route::patch('permissions/{permissionRequest}/approve', [DashDataController::class, 'approvePermissionRequest'])
                ->name('permissions.approve');
        });
    });
});

require __DIR__.'/settings.php';
