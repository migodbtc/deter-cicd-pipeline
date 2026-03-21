<?php

use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dash/dashboard')->name('dashboard');
    Route::inertia('dash/accounts', 'dash/accounts')->name('dash.accounts');
    Route::inertia('dash/permissions', 'dash/permissions')->name('dash.permissions');
    Route::inertia('dash/sanitize', 'dash/sanitize')->name('dash.sanitize');
    Route::inertia('dash/migrate', 'dash/migrate')->name('dash.migrate');
});

require __DIR__.'/settings.php';
