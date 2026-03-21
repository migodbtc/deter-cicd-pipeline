<?php

namespace App\Http\Controllers\Dash;

use App\Http\Controllers\Controller;
use App\Models\AccountRecord;
use App\Models\CsvArchive;
use App\Models\PermissionRequest;
use App\Models\RiskySigninEvent;
use App\Models\SanitizeOperationRun;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class DashDataController extends Controller
{
    public function importArchive(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'file_name' => ['required', 'string', 'max:255'],
            'row_count' => ['required', 'integer', 'min:0'],
            'header_columns' => ['required', 'array', 'min:1'],
            'header_columns.*' => ['required', 'string', 'max:255'],
            'validation_status' => ['required', Rule::in(['accepted', 'rejected'])],
        ]);

        $fileName = $validated['file_name'];
        $rowCount = (int) $validated['row_count'];
        $headerColumns = $validated['header_columns'];
        $validationStatus = $validated['validation_status'];

        $archive = CsvArchive::query()->create([
            'uploaded_by_user_id' => $request->user()?->id,
            'file_name' => $fileName,
            'file_hash' => hash('sha256', $fileName.'|'.$rowCount.'|'.microtime(true)),
            'file_size_bytes' => max(1024, $rowCount * 128),
            'row_count' => $rowCount,
            'header_columns' => $headerColumns,
            'validation_status' => $validationStatus,
            'validation_notes' => $validationStatus === 'accepted'
                ? 'Header validated from dashboard import flow.'
                : 'Header mismatch from dashboard import flow.',
            'storage_path' => 'archives/'.$fileName,
            'imported_at' => now(),
        ]);

        return response()->json($archive, 201);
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
