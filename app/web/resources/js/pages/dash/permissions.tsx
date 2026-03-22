import { Head, usePage } from '@inertiajs/react';
import {
    BadgeCheck,
    Eye,
    EyeOff,
    Info,
    LoaderCircle,
    Search,
    ShieldCheck,
    UserCog,
    UserRoundCheck,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import DashLoadingPanel from '@/components/dash-loading-panel';
import DataTablePagination from '@/components/data-table-pagination';
import DevToolOverlay from '@/components/dev-tool-overlay';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { fetchDashPage, mutateDashData } from '@/features/dash/api';
import AppLayout from '@/layouts/app-layout';
import type { Auth, BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Permissions',
        href: '/dash/permissions',
    },
];

type PermissionRequestApi = {
    id: number;
    principal_display_name: string | null;
    principal_user_principal_name: string;
    requested_role: 'user' | 'admin';
    status: 'pending' | 'approved' | 'rejected';
    birthday: string | null;
    sex: string | null;
    contact_number: string | null;
    address: string | null;
    source_created_at: string | null;
    source_updated_at: string | null;
    created_at: string;
    updated_at: string;
    account_password?: string | null;
};

type PermissionRow = {
    id: number;
    displayName: string;
    userPrincipalName: string;
    role: 'user' | 'admin';
    birthday: string;
    sex: string;
    contactNumber: string;
    address: string;
    createdAt: string;
    updatedAt: string;
    createdAtSystem: string;
    updatedAtSystem: string;
    accountPassword: string;
    approved: boolean;
};

function formatDateTime(value: string | null): string {
    if (!value) {
        return 'N/A';
    }

    return value.replace('T', ' ').slice(0, 16);
}

function formatDateOnly(value: string | null): string {
    if (!value) {
        return 'N/A';
    }

    const normalized = value.slice(0, 10);

    return normalized || 'N/A';
}

export default function Permissions() {
    const { auth } = usePage<{ auth: Auth }>().props;
    const isSuperadmin = auth.user.role === 'superadmin';

    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');
    const [approvalFilter, setApprovalFilter] = useState<'pending' | 'approved'>('pending');
    const [simulateNoData, setSimulateNoData] = useState(false);
    const [records, setRecords] = useState<PermissionRow[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRows, setTotalRows] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [selectedRecord, setSelectedRecord] = useState<PermissionRow | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const [approvalState, setApprovalState] = useState<Record<number, boolean>>({});

    useEffect(() => {
        let cancelled = false;

        if (simulateNoData) {
            setRecords([]);
            setIsLoading(false);
            setLoadError(null);
            setTotalRows(0);
            setTotalPages(1);

            return () => {
                cancelled = true;
            };
        }

        setIsLoading(true);
        setLoadError(null);

        fetchDashPage<PermissionRequestApi>('/dash/data/permissions', {
            per_page: 10,
            page,
            search,
            role: roleFilter,
            status: approvalFilter,
        })
            .then((payload) => {
                if (cancelled) {
                    return;
                }

                const mapped = payload.data
                    .filter((row) => row.status !== 'rejected')
                    .map((row) => ({
                        id: row.id,
                        displayName: row.principal_display_name ?? 'Unknown',
                        userPrincipalName: row.principal_user_principal_name,
                        role: row.requested_role,
                        birthday: formatDateOnly(row.birthday),
                        sex: row.sex ? row.sex.charAt(0).toUpperCase() + row.sex.slice(1) : 'N/A',
                        contactNumber: row.contact_number ?? 'N/A',
                        address: row.address ?? 'N/A',
                        createdAt: formatDateTime(row.source_created_at),
                        updatedAt: formatDateTime(row.source_updated_at),
                        createdAtSystem: formatDateTime(row.created_at),
                        updatedAtSystem: formatDateTime(row.updated_at),
                        accountPassword: row.account_password ?? 'N/A',
                        approved: row.status === 'approved',
                    }));

                setRecords(mapped);
                setTotalRows(payload.total);
                setTotalPages(Math.max(1, payload.last_page));
                setIsLoading(false);
            })
            .catch(() => {
                if (cancelled) {
                    return;
                }

                setRecords([]);
                setTotalRows(0);
                setTotalPages(1);
                setLoadError('Failed to load permission requests from the database.');
                setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [approvalFilter, page, roleFilter, search, simulateNoData]);

    const decorated = useMemo(() => {
        return records.map((row) => ({
            ...row,
            approved: approvalState[row.id] ?? row.approved,
        }));
    }, [approvalState, records]);

    const counters = useMemo(() => {
        const users = decorated.filter((row) => row.role === 'user').length;
        const admins = decorated.filter((row) => row.role === 'admin').length;
        const approved = decorated.filter((row) => row.approved).length;
        const pending = decorated.length - approved;

        return { users, admins, approved, pending };
    }, [decorated]);

    const approveRecord = (id: number) => {
        setBusyId(id);

        mutateDashData<{ message: string; id: number }>(`/dash/data/permissions/${id}/approve`, 'PATCH')
            .then(() => {
                setApprovalState((prev) => ({
                    ...prev,
                    [id]: true,
                }));

                setRecords((prev) => prev.map((row) => (row.id === id ? { ...row, approved: true } : row)));
            })
            .catch((error: unknown) => {
                setLoadError(error instanceof Error && error.message ? error.message : 'Failed to approve permission request.');
            })
            .finally(() => {
                setBusyId(null);
            });
    };

    if (isLoading && !simulateNoData) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Permissions" />
                <div className="flex h-full min-h-[70vh] flex-1 items-center justify-center p-6">
                    <DashLoadingPanel
                        title="Loading permission requests"
                        description="Pulling pending and approved records from the database so the approval desk is fully live."
                    />
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Permissions" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                {loadError && (
                    <section className="rounded-xl border border-[#BF1D1D]/55 bg-[#692121]/35 px-4 py-3 text-sm text-[#FFF4D7]">
                        {loadError}
                    </section>
                )}
                <section className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">Permission Approval Desk</p>
                    <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Superadmin approval flow for pending user and admin accounts.
                    </h1>
                    <p className="mt-2 text-sm text-[#E4BEB9]">
                        Signed in as {auth.user.name}. {isSuperadmin ? 'Superadmin access enabled.' : 'Admin access enabled.'}
                    </p>
                </section>

                <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <UserRoundCheck className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{counters.users}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Users On Page</p>
                    </article>
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <UserCog className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{counters.admins}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Admins On Page</p>
                    </article>
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <BadgeCheck className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{counters.approved}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Approved On Page</p>
                    </article>
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <ShieldCheck className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{totalRows}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Filtered Total</p>
                    </article>
                </section>

                <section className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                    <div className="grid gap-3 md:grid-cols-3">
                        <label className="relative">
                            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#E4BEB9]" />
                            <input
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search pending approvals"
                                className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 py-2 pr-3 pl-9 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                            />
                        </label>

                        <select
                            value={roleFilter}
                            onChange={(event) => {
                                setRoleFilter(event.target.value as 'all' | 'user' | 'admin');
                                setPage(1);
                            }}
                            className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                        >
                            <option value="all">All roles</option>
                            <option value="user">Users</option>
                            <option value="admin">Admins</option>
                        </select>

                        <select
                            value={approvalFilter}
                            onChange={(event) => {
                                setApprovalFilter(event.target.value as 'pending' | 'approved');
                                setPage(1);
                            }}
                            className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                        >
                            <option value="pending">Pending approvals</option>
                            <option value="approved">Approved accounts</option>
                        </select>
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4BEB9]/20">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-[#1F1F22]/65 text-[11px] uppercase tracking-widest text-[#E4BEB9]">
                                <tr>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">UPN</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {decorated.map((row) => (
                                    <tr key={row.id} className="border-t border-[#E4BEB9]/15 text-[#FFF4D7]">
                                        <td className="px-4 py-3">{row.displayName}</td>
                                        <td className="px-4 py-3 text-[#E4BEB9]">{row.userPrincipalName}</td>
                                        <td className="px-4 py-3">
                                            <span className="rounded border border-[#F5BB78]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#F5BB78]">
                                                {row.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7] transition hover:border-[#F5BB78]/55"
                                                    onClick={() => {
                                                        setSelectedRecord(row);
                                                        setShowPassword(false);
                                                    }}
                                                >
                                                    <Info className="h-3 w-3" />
                                                    Info
                                                </button>
                                                {row.approved ? (
                                                    <span className="inline-flex items-center gap-1 rounded border border-[#5BA35B]/55 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#B8E4BD]">
                                                        <BadgeCheck className="h-3 w-3" />
                                                        Approved
                                                    </span>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7] transition hover:border-[#F5BB78]/55 disabled:cursor-not-allowed disabled:opacity-60"
                                                        onClick={() => approveRecord(row.id)}
                                                        disabled={busyId === row.id}
                                                    >
                                                        {busyId === row.id ? (
                                                            <LoaderCircle className="h-3 w-3 animate-spin" />
                                                        ) : (
                                                            <ShieldCheck className="h-3 w-3" />
                                                        )}
                                                        {busyId === row.id ? 'Approving' : 'Approve'}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#E4BEB9]">
                        <p>
                            Showing {decorated.length} of {totalRows} permission requests
                        </p>
                        <DataTablePagination
                            page={page}
                            totalPages={totalPages}
                            onFirst={() => setPage(1)}
                            onPrev={() => setPage((prev) => Math.max(1, prev - 1))}
                            onNext={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                            onLast={() => setPage(totalPages)}
                        />
                    </div>
                </section>
            </div>

            <Dialog open={selectedRecord !== null} onOpenChange={(open) => (!open ? setSelectedRecord(null) : null)}>
                <DialogContent className="border-[#E4BEB9]/25 bg-[#131314] text-[#FFF4D7]">
                    <DialogHeader>
                        <DialogTitle>Account Information</DialogTitle>
                        <DialogDescription className="text-[#E4BEB9]">
                            Full account metadata for {selectedRecord?.displayName ?? 'selected user'}.
                        </DialogDescription>
                    </DialogHeader>

                    {selectedRecord && (
                        <div className="space-y-4 text-sm">
                            <section className="rounded-lg border border-[#E4BEB9]/25 bg-[#1F1F22]/35 px-3 py-2">
                                <p className="mb-2 text-xs uppercase tracking-[0.08em] text-[#E4BEB9]">Personal Details</p>
                                <div className="grid grid-cols-[130px_1fr] gap-x-3 gap-y-1">
                                    <span className="text-[#E4BEB9]">Name</span><span>{selectedRecord.displayName}</span>
                                    <span className="text-[#E4BEB9]">UPN</span><span>{selectedRecord.userPrincipalName}</span>
                                    <span className="text-[#E4BEB9]">Role</span><span>{selectedRecord.role}</span>
                                    <span className="text-[#E4BEB9]">Birthday</span><span>{selectedRecord.birthday}</span>
                                    <span className="text-[#E4BEB9]">Sex</span><span>{selectedRecord.sex}</span>
                                </div>
                            </section>

                            <section className="rounded-lg border border-[#E4BEB9]/25 bg-[#1F1F22]/35 px-3 py-2">
                                <p className="mb-2 text-xs uppercase tracking-[0.08em] text-[#E4BEB9]">Additional Details</p>
                                <div className="grid grid-cols-[130px_1fr] gap-x-3 gap-y-1">
                                    <span className="text-[#E4BEB9]">Contact</span><span>{selectedRecord.contactNumber}</span>
                                    <span className="text-[#E4BEB9]">Address</span><span>{selectedRecord.address}</span>
                                </div>
                            </section>

                            <section className="rounded-lg border border-[#E4BEB9]/25 bg-[#1F1F22]/35 px-3 py-2">
                                <p className="mb-2 text-xs uppercase tracking-[0.08em] text-[#E4BEB9]">Timestamps</p>
                                <div className="grid grid-cols-[130px_1fr] gap-x-3 gap-y-1">
                                    <span className="text-[#E4BEB9]">Source Created</span><span>{selectedRecord.createdAt}</span>
                                    <span className="text-[#E4BEB9]">Source Updated</span><span>{selectedRecord.updatedAt}</span>
                                    <span className="text-[#E4BEB9]">System Created</span><span>{selectedRecord.createdAtSystem}</span>
                                    <span className="text-[#E4BEB9]">System Updated</span><span>{selectedRecord.updatedAtSystem}</span>
                                </div>
                            </section>

                            {isSuperadmin && (
                                <div className="rounded-lg border border-[#E4BEB9]/25 bg-[#1F1F22]/35 px-3 py-2">
                                    <p className="text-[#E4BEB9]">Password</p>
                                    <div className="mt-1 inline-flex items-center gap-2">
                                        <span className="font-mono text-xs text-[#FFF4D7]">
                                            {showPassword ? selectedRecord.accountPassword : '••••••••••••'}
                                        </span>
                                        <button
                                            type="button"
                                            className="inline-flex cursor-pointer items-center justify-center rounded border border-[#E4BEB9]/35 p-1 text-[#FFF4D7] hover:border-[#F5BB78]/55"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        >
                                            {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <DialogFooter>
                        <button
                            type="button"
                            onClick={() => setSelectedRecord(null)}
                            className="cursor-pointer rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#E4BEB9]"
                        >
                            Close
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <DevToolOverlay title="Permissions Scenario Controls">
                <label className="flex items-center justify-between gap-3">
                    <span>Simulate no pending approvals</span>
                    <input
                        type="checkbox"
                        checked={simulateNoData}
                        onChange={(event) => {
                            setSimulateNoData(event.target.checked);
                            setPage(1);
                        }}
                    />
                </label>
            </DevToolOverlay>
        </AppLayout>
    );
}
