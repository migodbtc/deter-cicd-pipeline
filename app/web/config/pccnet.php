<?php

return [
    'expected_csv_columns' => [
        'Display name',
        'User principal name',
        'First name',
        'Last name',
        'Title',
        'Department',
        'Licenses',
        'Password',
    ],

    'python_worker' => [
        'binary' => env('PYTHON_BIN', 'python'),
        'script_path' => env('PYTHON_WORKER_SCRIPT', base_path('../python/main.py')),
    ],
];
