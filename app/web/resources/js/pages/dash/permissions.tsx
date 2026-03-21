import { Head, usePage } from '@inertiajs/react';
import {
    BadgeCheck,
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
import { fetchDashPage, mutateDashData } from '@/features/dash/api';
import { useClientPagination } from '@/hooks/use-client-pagination';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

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
    approved: boolean;
};

function formatDateTime(value: string | null): string {
    if (!value) {
        return 'N/A';
    }

    return value.replace('T', ' ').slice(0, 16);
}

export default function Permissions() {
    const { auth } = usePage().props;

    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');
    const [approvalFilter, setApprovalFilter] = useState<'pending' | 'approved'>('pending');
    const [simulateNoData, setSimulateNoData] = useState(false);
    const [records, setRecords] = useState<PermissionRow[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);

    const [approvalState, setApprovalState] = useState<Record<number, boolean>>({});

    useEffect(() => {
        let cancelled = false;

        if (simulateNoData) {
            setRecords([]);
            setIsLoading(false);
            setLoadError(null);
            return () => {
                cancelled = true;
            };
        }

        setIsLoading(true);
        setLoadError(null);

        fetchDashPage<PermissionRequestApi>('/dash/data/permissions', { per_page: 500 })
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
                        birthday: row.birthday ?? 'N/A',
                        sex: row.sex ? row.sex.charAt(0).toUpperCase() + row.sex.slice(1) : 'N/A',
                        contactNumber: row.contact_number ?? 'N/A',
                        address: row.address ?? 'N/A',
                        createdAt: formatDateTime(row.source_created_at),
                        updatedAt: formatDateTime(row.source_updated_at),
                        approved: row.status === 'approved',
                    }));

                setRecords(mapped);
                setIsLoading(false);
            })
            .catch(() => {
                if (cancelled) {
                    return;
                }

                setRecords([]);
                setLoadError('Failed to load permission requests from the database.');
                setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [simulateNoData]);

    const decorated = useMemo(() => {
        return records.map((row) => ({
            ...row,
            approved: approvalState[row.id] ?? row.approved,
        }));
    }, [approvalState, records]);

    const filtered = useMemo(() => {
        return decorated.filter((row) => {
            const haystack = `${row.displayName} ${row.userPrincipalName} ${row.address}`.toLowerCase();
            const searchMatch = haystack.includes(search.toLowerCase());
            const roleMatch = roleFilter === 'all' ? true : row.role === roleFilter;
            const approvalMatch = approvalFilter === 'approved' ? row.approved : !row.approved;
            return searchMatch && roleMatch && approvalMatch;
        });
    }, [approvalFilter, decorated, roleFilter, search]);

    const {
        page,
        totalPages,
        pageRows,
        setPage,
        toFirstPage,
        toPreviousPage,
        toNextPage,
        toLastPage,
    } = useClientPagination(filtered, 10);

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
            .catch(() => {
                setLoadError('Failed to approve permission request. Please try again.');
            })
            .finally(() => {
                setBusyId(null);
            });
    };

    if (isLoading && !simulateNoData) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Permissions" />
                <div className="flex h-full flex-1 items-center justify-center p-6">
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
                        Signed in as {auth.user.name}. Superadmin default account can approve pending principals.
                    </p>
                </section>

                <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <UserRoundCheck className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{counters.users}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Pending Users</p>
                    </article>
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <UserCog className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{counters.admins}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Pending Admins</p>
                    </article>
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <BadgeCheck className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{counters.approved}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Approved</p>
                    </article>
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <ShieldCheck className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{counters.pending}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Needs Approval</p>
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
                                    toFirstPage();
                                }}
                                placeholder="Search pending approvals"
                                className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 py-2 pr-3 pl-9 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                            />
                        </label>

                        <select
                            value={roleFilter}
                            onChange={(event) => {
                                setRoleFilter(event.target.value as 'all' | 'user' | 'admin');
                                toFirstPage();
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
                                toFirstPage();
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
                                    <th className="px-4 py-3">Birthday</th>
                                    <th className="px-4 py-3">Sex</th>
                                    <th className="px-4 py-3">Contact</th>
                                    <th className="px-4 py-3">Address</th>
                                    <th className="px-4 py-3">Created</th>
                                    <th className="px-4 py-3">Updated</th>
                                    <th className="px-4 py-3">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pageRows.map((row) => (
                                    <tr key={row.id} className="border-t border-[#E4BEB9]/15 text-[#FFF4D7]">
                                        <td className="px-4 py-3">{row.displayName}</td>
                                        <td className="px-4 py-3 text-[#E4BEB9]">{row.userPrincipalName}</td>
                                        <td className="px-4 py-3">
                                            <span className="rounded border border-[#F5BB78]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#F5BB78]">
                                                {row.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">{row.birthday}</td>
                                        <td className="px-4 py-3">{row.sex}</td>
                                        <td className="px-4 py-3">{row.contactNumber}</td>
                                        <td className="px-4 py-3">{row.address}</td>
                                        <td className="px-4 py-3 text-[#E4BEB9]">{row.createdAt}</td>
                                        <td className="px-4 py-3 text-[#E4BEB9]">{row.updatedAt}</td>
                                        <td className="px-4 py-3">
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
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#E4BEB9]">
                        <p>
                            Showing {pageRows.length} of {filtered.length} permission requests
                        </p>
                        <DataTablePagination
                            page={page}
                            totalPages={totalPages}
                            onFirst={toFirstPage}
                            onPrev={toPreviousPage}
                            onNext={toNextPage}
                            onLast={toLastPage}
                        />
                    </div>
                </section>
            </div>

            <DevToolOverlay title="Permissions Scenario Controls">
                <label className="flex items-center justify-between gap-3">
                    <span>Simulate no pending approvals</span>
                    <input
                        type="checkbox"
                        checked={simulateNoData}
                        onChange={(event) => setSimulateNoData(event.target.checked)}
                    />
                </label>
            </DevToolOverlay>
        </AppLayout>
    );
}
