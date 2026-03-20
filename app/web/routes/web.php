<?php

use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::inertia('/', 'welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dash/dashboard')->name('dashboard');
    Route::inertia('dash/user-table', 'dash/user-table')->name('dash.user-table');
    Route::inertia('dash/data-cleaning', 'dash/data-cleaning')->name('dash.data-cleaning');
    Route::inertia('dash/licenses', 'dash/licenses')->name('dash.licenses');
    Route::inertia('dash/account-check', 'dash/account-check')->name('dash.account-check');
    Route::inertia('dash/risky-users', 'dash/risky-users')->name('dash.risky-users');
    Route::inertia('dash/resets', 'dash/resets')->name('dash.resets');
    Route::inertia('dash/new-accounts', 'dash/new-accounts')->name('dash.new-accounts');
    Route::inertia('dash/imports', 'dash/imports')->name('dash.imports');
});

require __DIR__.'/settings.php';
