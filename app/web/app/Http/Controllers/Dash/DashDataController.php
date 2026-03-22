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
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DashDataController extends Controller
{
    public function exportArchive(Request $request): StreamedResponse
    {
        $archiveId = $request->integer('archive_id');

        $archive = $archiveId
            ? CsvArchive::query()->find($archiveId)
            : CsvArchive::query()->where('validation_status', 'accepted')->latest('created_at')->first();

        if (! $archive) {
            abort(404, 'No archive available for export.');
        }

        $records = AccountRecord::query()
            ->where('csv_archive_id', $archive->id)
            ->orderBy('display_name')
            ->get([
                'display_name',
                'user_principal_name',
                'first_name',
                'last_name',
                'title',
                'department',
                'licenses',
                'password',
            ]);

        if ($records->isEmpty()) {
            $records = AccountRecord::query()
                ->orderBy('display_name')
                ->get([
                    'display_name',
                    'user_principal_name',
                    'first_name',
                    'last_name',
                    'title',
                    'department',
                    'licenses',
                    'password',
                ]);
        }

        $headers = config('pccnet.expected_csv_columns', [
            'Display name',
            'User principal name',
            'First name',
            'Last name',
            'Title',
            'Department',
            'Licenses',
            'Password',
        ]);

        if ($records->isEmpty() && $archive->storage_path && Storage::exists($archive->storage_path)) {
            $originalName = pathinfo($archive->file_name ?? ('archive-'.$archive->id.'.csv'), PATHINFO_BASENAME);
            $filename = 'export-archive-'.$archive->id.'-raw-'.$originalName;

            return response()->streamDownload(function () use ($archive) {
                $stream = Storage::readStream($archive->storage_path);
                if ($stream === false) {
                    return;
                }

                fpassthru($stream);

                if (is_resource($stream)) {
                    fclose($stream);
                }
            }, $filename, [
                'Content-Type' => 'text/csv; charset=UTF-8',
                'Cache-Control' => 'no-store, no-cache, must-revalidate',
            ]);
        }

        $filename = 'export-archive-'.$archive->id.'-'.now()->format('Ymd_His').'.csv';

        return response()->streamDownload(function () use ($records, $headers) {
            $stream = fopen('php://output', 'w');
            if ($stream === false) {
                return;
            }

            fputcsv($stream, $headers);

            foreach ($records as $record) {
                fputcsv($stream, [
                    $record->display_name,
                    $record->user_principal_name,
                    $record->first_name,
                    $record->last_name,
                    $record->title,
                    $record->department,
                    $record->licenses,
                    $record->password,
                ]);
            }

            fclose($stream);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Cache-Control' => 'no-store, no-cache, must-revalidate',
        ]);
    }

    public function importArchive(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'csv_file' => [
                'required',
                'file',
                'max:102400',
                'mimetypes:text/plain,text/csv,application/csv,application/vnd.ms-excel,application/octet-stream',
            ],
        ]);

        $file = $validated['csv_file'];
        $fileName = $file->getClientOriginalName();
        $path = $file->storeAs('archives', now()->format('Ymd_His_').$fileName);

        $headerColumns = [];
        $rowCount = 0;
        $filledRows = 0;
        $departmentConsistentRows = 0;
        $knownDepartments = [
            'college department', 'college',
            'senior high school', 'senior high school department',
            'junior high school', 'jhs',
            'grade school', 'grade school department',
        ];

        $csvPath = Storage::path($path);
        $handle = fopen($csvPath, 'rb');

        if ($handle !== false) {
            $firstLine = fgets($handle);
            $delimiter = $this->detectDelimiter((string) $firstLine);

            if ($firstLine !== false) {
                $headerColumns = $this->parseDelimitedLine($firstLine, $delimiter);
            }

            $normalizedHeader = array_map(fn ($value) => $this->normalizeHeaderColumn($value), $headerColumns);
            $departmentIndex = array_search($this->normalizeHeaderColumn('Department'), $normalizedHeader, true);

            while (($line = fgets($handle)) !== false) {
                if (trim($line) === '') {
                    continue;
                }

                $rowCount++;
                $columns = $this->parseDelimitedLine($line, $delimiter);

                if ($headerColumns === [] || count($columns) !== count($headerColumns)) {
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

            fclose($handle);
        }

        $expectedColumns = config('pccnet.expected_csv_columns', []);
        $normalizedExpected = array_map(fn ($value) => $this->normalizeHeaderColumn((string) $value), $expectedColumns);
        $normalizedHeader = array_map(fn ($value) => $this->normalizeHeaderColumn((string) $value), $headerColumns);

        $headerValid = $normalizedExpected === $normalizedHeader;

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
        $perPage = max(1, min(1000, (int) $request->integer('per_page', 100)));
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

        $query = PermissionRequest::query()->addSelect([
            'account_password' => AccountRecord::query()
                ->select('password')
                ->whereColumn('user_principal_name', 'permission_requests.principal_user_principal_name')
                ->latest('updated_at')
                ->limit(1),
        ]);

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

    public function startCleaningRun(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'selected_rules' => ['required', 'array', 'min:1'],
            'selected_rules.*' => ['string'],
        ]);

        $run = SanitizeOperationRun::query()->create([
            'operation_type' => 'cleaning',
            'status' => 'queued',
            'initiated_by_user_id' => $request->user()?->id,
            'selected_rules' => array_values(array_unique($validated['selected_rules'])),
            'progress' => 0,
            'cancellable_until' => now()->addSeconds(5),
            'started_at' => null,
            'finished_at' => null,
        ]);

        return response()->json($run, 201);
    }

    public function completeCleaningRun(Request $request, SanitizeOperationRun $sanitizeOperationRun): JsonResponse
    {
        if ($sanitizeOperationRun->operation_type !== 'cleaning') {
            abort(422, 'Only cleaning runs can be completed through this endpoint.');
        }

        if ($sanitizeOperationRun->status === 'cancelled') {
            abort(422, 'Cancelled runs cannot be completed.');
        }

        $sanitizeOperationRun->update([
            'status' => 'completed',
            'progress' => 100,
            'started_at' => $sanitizeOperationRun->started_at ?? now(),
            'finished_at' => now(),
            'cancellable_until' => null,
        ]);

        return response()->json([
            'id' => $sanitizeOperationRun->id,
            'status' => $sanitizeOperationRun->status,
            'selected_rules' => $sanitizeOperationRun->selected_rules,
        ]);
    }

    public function cancelCleaningRun(Request $request, SanitizeOperationRun $sanitizeOperationRun): JsonResponse
    {
        if ($sanitizeOperationRun->operation_type !== 'cleaning') {
            abort(422, 'Only cleaning runs can be cancelled through this endpoint.');
        }

        if ($sanitizeOperationRun->status !== 'queued') {
            abort(422, 'Only queued runs can be cancelled.');
        }

        if (! $sanitizeOperationRun->cancellable_until || now()->greaterThan($sanitizeOperationRun->cancellable_until)) {
            abort(422, 'Cancellation window has expired.');
        }

        $sanitizeOperationRun->update([
            'status' => 'cancelled',
            'progress' => 0,
            'finished_at' => now(),
            'cancellable_until' => null,
        ]);

        return response()->json([
            'id' => $sanitizeOperationRun->id,
            'status' => $sanitizeOperationRun->status,
        ]);
    }

    public function resetMigrateData(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'target' => ['required', 'string', 'in:accounts,users,archives'],
        ]);

        $target = $validated['target'];
        $deleted = 0;

        DB::transaction(function () use ($target, $request, &$deleted) {
            if ($target === 'accounts') {
                $deleted = AccountRecord::query()->count();
                AccountRecord::query()->delete();
                RiskySigninEvent::query()->delete();
                return;
            }

            if ($target === 'archives') {
                $deleted = CsvArchive::query()->count();
                AccountRecord::query()->delete();
                RiskySigninEvent::query()->delete();
                CsvArchive::query()->delete();
                Storage::deleteDirectory('archives');
                Storage::deleteDirectory('analytics');
                return;
            }

            $currentUserId = $request->user()?->id;
            $query = \App\Models\User::query()->where('role', '!=', 'superadmin');
            if ($currentUserId) {
                $query->where('id', '!=', $currentUserId);
            }

            $deleted = $query->count();
            $query->delete();
        });

        return response()->json([
            'target' => $target,
            'deleted' => $deleted,
            'message' => ucfirst($target).' reset completed.',
        ]);
    }

    private function detectDelimiter(string $line): string
    {
        $sample = trim($line);
        if ($sample === '') {
            return ',';
        }

        $candidates = [',', "\t", ';'];
        $bestDelimiter = ',';
        $bestScore = -1;

        foreach ($candidates as $candidate) {
            $score = substr_count($sample, $candidate);
            if ($score > $bestScore) {
                $bestScore = $score;
                $bestDelimiter = $candidate;
            }
        }

        return $bestDelimiter;
    }

    private function parseDelimitedLine(string $line, string $delimiter): array
    {
        $clean = str_starts_with($line, "\xEF\xBB\xBF") ? substr($line, 3) : $line;

        return array_map(
            static fn ($value) => trim((string) $value),
            str_getcsv($clean, $delimiter)
        );
    }

    private function normalizeHeaderColumn(string $value): string
    {
        $clean = str_replace("\xEF\xBB\xBF", '', $value);
        $clean = mb_strtolower(trim($clean));

        return (string) preg_replace('/\s+/', ' ', $clean);
    }
}
