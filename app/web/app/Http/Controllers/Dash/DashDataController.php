<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Jobs\ProcessCsvArchiveJob;
use App\Models\AccountRecord;
use App\Models\CsvArchive;
use App\Models\PermissionRequest;
use App\Models\RiskySigninEvent;
use App\Models\SanitizeOperationRun;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class DashDataController extends Controller
{
    public function importArchive(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'csv_file' => ['required', 'file', 'mimes:csv,txt', 'max:51200'],
        ]);

        $file = $validated['csv_file'];
        $fileName = $file->getClientOriginalName();
        $path = $file->storeAs('archives', now()->format('Ymd_His_').$fileName);

        $rows = file(Storage::path($path), FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) ?: [];
        $headerColumns = [];

        if ($rows !== []) {
            $headerColumns = str_getcsv($rows[0]);
            $headerColumns = array_map(static fn ($value) => trim((string) $value), $headerColumns);
        }

        $expectedColumns = config('pccnet.expected_csv_columns', []);
        $normalizedExpected = array_map(static fn ($value) => mb_strtolower(trim((string) $value)), $expectedColumns);
        $normalizedHeader = array_map(static fn ($value) => mb_strtolower(trim((string) $value)), $headerColumns);

        $headerValid = $normalizedExpected === $normalizedHeader;
        $rowCount = max(0, count($rows) - 1);

        $filledRows = 0;
        $departmentConsistentRows = 0;
        $knownDepartments = [
            'college department', 'college',
            'senior high school', 'senior high school department',
            'junior high school', 'jhs',
            'grade school', 'grade school department',
        ];

        if ($rowCount > 0 && $headerColumns !== []) {
            $departmentIndex = array_search('Department', $headerColumns, true);

            foreach (array_slice($rows, 1) as $line) {
                $columns = str_getcsv($line);
                if (count($columns) !== count($headerColumns)) {
                    continue;
                }

                $allFilled = true;
                foreach ($columns as $column) {
                    if (trim((string) $column) === '') {
                        $allFilled = false;
                        break;
                    }
                }

                if ($allFilled) {
                    $filledRows++;
                }

                if ($departmentIndex !== false && isset($columns[$departmentIndex])) {
                    $departmentValue = mb_strtolower(trim((string) $columns[$departmentIndex]));
                    if ($departmentValue !== '' && in_array($departmentValue, $knownDepartments, true)) {
                        $departmentConsistentRows++;
                    }
                }
            }
        }

        $missingFieldCompletion = $rowCount > 0 ? round(($filledRows / $rowCount) * 100, 2) : 0.0;
        $departmentConsistency = $rowCount > 0 ? round(($departmentConsistentRows / $rowCount) * 100, 2) : 0.0;
        $validationStatus = $headerValid ? 'accepted' : 'rejected';

        $archive = CsvArchive::query()->create([
            'uploaded_by_user_id' => $request->user()?->id,
            'file_name' => $fileName,
            'file_hash' => hash_file('sha256', Storage::path($path)),
            'file_size_bytes' => $file->getSize(),
            'row_count' => $rowCount,
            'header_columns' => $headerColumns,
            'validation_status' => $validationStatus,
            'validation_notes' => $validationStatus === 'accepted'
                ? 'Header validated. Queued for Python processing.'
                : 'Header mismatch from dashboard import flow.',
            'storage_path' => $path,
            'imported_at' => now(),
        ]);

        if ($validationStatus === 'accepted') {
            ProcessCsvArchiveJob::dispatch($archive->id);
        }

        return response()->json([
            ...$archive->toArray(),
            'department_consistency' => $departmentConsistency,
            'missing_field_completion' => $missingFieldCompletion,
            'queued' => $validationStatus === 'accepted',
        ], 201);
    }

    public function csvSchema(): JsonResponse
    {
        return response()->json([
            'expected_columns' => config('pccnet.expected_csv_columns', []),
        ]);
    }

    public function analyticsSummary(): JsonResponse
    {
        $latestArchive = CsvArchive::query()
            ->where('validation_status', 'accepted')
            ->latest('created_at')
            ->first();

        $fallback = [
            'archive_id' => $latestArchive?->id,
            'total_accounts' => AccountRecord::query()->count(),
            'risky_accounts' => AccountRecord::query()->where('risk_flag', true)->count(),
            'duplicate_accounts' => AccountRecord::query()->where('is_duplicate', true)->count(),
            'a3_ratio' => 0,
            'predicted_next_cycle_risky' => 0,
            'source' => 'fallback',
        ];

        if (! $latestArchive) {
            return response()->json($fallback);
        }

        $analyticsPath = 'analytics/archive_'.$latestArchive->id.'_summary.json';

        if (! Storage::exists($analyticsPath)) {
            $total = AccountRecord::query()->where('csv_archive_id', $latestArchive->id)->count();
            $a3 = AccountRecord::query()
                ->where('csv_archive_id', $latestArchive->id)
                ->where('licenses', 'like', '%A3%')
                ->count();

            return response()->json([
                ...$fallback,
                'archive_id' => $latestArchive->id,
                'a3_ratio' => $total > 0 ? round(($a3 / $total) * 100, 2) : 0,
            ]);
        }

        $content = Storage::get($analyticsPath);
        $decoded = json_decode($content, true);

        if (! is_array($decoded)) {
            return response()->json($fallback);
        }

        return response()->json([
            ...$fallback,
            ...$decoded,
            'source' => 'python-worker',
        ]);
    }

    public function approvePermissionRequest(Request $request, PermissionRequest $permissionRequest): JsonResponse
    {
        $permissionRequest->update([
            'status' => 'approved',
            'approved_by_user_id' => $request->user()?->id,
            'approved_at' => now(),
            'rejected_at' => null,
        ]);

        return response()->json([
            'message' => 'Permission request approved.',
            'id' => $permissionRequest->id,
        ]);
    }

    public function accounts(Request $request): JsonResponse
    {
        $perPage = max(1, min(100, (int) $request->integer('per_page', 10)));
        $tab = $request->string('tab')->toString();
        $search = trim((string) $request->string('search'));

        $query = AccountRecord::query();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('display_name', 'like', "%{$search}%")
                    ->orWhere('user_principal_name', 'like', "%{$search}%");
            });
        }

        if ($department = trim((string) $request->string('department'))) {
            if ($department !== 'all') {
                $query->where('department', $department);
            }
        }

        if ($title = trim((string) $request->string('title'))) {
            if ($title !== 'all') {
                $query->where('title', $title);
            }
        }

        if ($license = trim((string) $request->string('license'))) {
            if ($license !== 'all') {
                $query->where('licenses', 'like', "%{$license}%");
            }
        }

        if ($tab === 'licenses') {
            $query->whereNotNull('licenses');
        }

        if ($tab === 'anomalies') {
            $query->where(function ($q) {
                $q->where('risk_flag', true)->orWhere('blocked', true);
            });
        }

        if ($tab === 'duplicates') {
            $query->where(function ($q) {
                $q->where('is_duplicate', true)->orWhere('blocked', true);
            });
        }

        $records = $query
            ->orderBy('display_name')
            ->paginate($perPage)
            ->withQueryString();

        return response()->json($records);
    }

    public function permissions(Request $request): JsonResponse
    {
        $perPage = max(1, min(100, (int) $request->integer('per_page', 10)));
        $search = trim((string) $request->string('search'));

        $query = PermissionRequest::query();

        if ($search !== '') {
            $query->where(function ($q) use ($search) {
                $q->where('principal_display_name', 'like', "%{$search}%")
                    ->orWhere('principal_user_principal_name', 'like', "%{$search}%")
                    ->orWhere('address', 'like', "%{$search}%");
            });
        }

        if ($role = trim((string) $request->string('role'))) {
            if (in_array($role, ['user', 'admin'], true)) {
                $query->where('requested_role', $role);
            }
        }

        if ($status = trim((string) $request->string('status'))) {
            if (in_array($status, ['pending', 'approved', 'rejected'], true)) {
                $query->where('status', $status);
            }
        }

        $records = $query
            ->latest('created_at')
            ->paginate($perPage)
            ->withQueryString();

        return response()->json($records);
    }

    public function archives(Request $request): JsonResponse
    {
        $perPage = max(1, min(100, (int) $request->integer('per_page', 10)));

        $query = CsvArchive::query()->with('uploader:id,name,email');

        if ($search = trim((string) $request->string('search'))) {
            $query->where('file_name', 'like', "%{$search}%");
        }

        if ($status = trim((string) $request->string('status'))) {
            if (in_array($status, ['accepted', 'rejected'], true)) {
                $query->where('validation_status', $status);
            }
        }

        return response()->json(
            $query->latest('created_at')->paginate($perPage)->withQueryString()
        );
    }

    public function sanitizeRuns(Request $request): JsonResponse
    {
        $perPage = max(1, min(100, (int) $request->integer('per_page', 10)));

        $query = SanitizeOperationRun::query()->with('initiator:id,name,email');

        if ($operationType = trim((string) $request->string('operation_type'))) {
            if (in_array($operationType, ['cleaning', 'reset'], true)) {
                $query->where('operation_type', $operationType);
            }
        }

        if ($status = trim((string) $request->string('status'))) {
            if (in_array($status, ['queued', 'running', 'completed', 'cancelled', 'failed'], true)) {
                $query->where('status', $status);
            }
        }

        if ($target = trim((string) $request->string('target_user_principal_name'))) {
            $query->where('target_user_principal_name', 'like', "%{$target}%");
        }

        return response()->json(
            $query->latest('created_at')->paginate($perPage)->withQueryString()
        );
    }

    public function riskySignins(Request $request): JsonResponse
    {
        $perPage = max(1, min(100, (int) $request->integer('per_page', 10)));

        $query = RiskySigninEvent::query();

        if ($search = trim((string) $request->string('search'))) {
            $query->where('user_principal_name', 'like', "%{$search}%");
        }

        if ($riskLevel = trim((string) $request->string('risk_level'))) {
            $query->where('risk_level', $riskLevel);
        }

        return response()->json(
            $query->latest('occurred_at')->paginate($perPage)->withQueryString()
        );
    }
}
