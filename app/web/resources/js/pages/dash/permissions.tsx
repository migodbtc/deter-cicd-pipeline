import { Head, usePage } from '@inertiajs/react';
import {
    BadgeCheck,
    Search,
    ShieldCheck,
    UserCog,
    UserRoundCheck,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import DataTablePagination from '@/components/data-table-pagination';
import DevToolOverlay from '@/components/dev-tool-overlay';
import AppLayout from '@/layouts/app-layout';
import { mockPccnetData } from '@/data/mock-pccnet';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Permissions',
        href: '/dash/permissions',
    },
];

type PendingPermission = {
    id: number;
    displayName: string;
    userPrincipalName: string;
    role: 'user' | 'admin';
    birthday: string;
    sex: 'Male' | 'Female';
    contactNumber: string;
    address: string;
    createdAt: string;
    updatedAt: string;
    approved: boolean;
};

const seededAddress = [
    'Quezon City, Metro Manila',
    'Pasig City, Metro Manila',
    'Marikina City, Metro Manila',
    'Makati City, Metro Manila',
    'Taguig City, Metro Manila',
    'Mandaluyong City, Metro Manila',
];

export default function Permissions() {
    const { auth } = usePage().props;

    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');
    const [approvalFilter, setApprovalFilter] = useState<'pending' | 'approved'>('pending');
    const [page, setPage] = useState(1);
    const [simulateNoData, setSimulateNoData] = useState(false);

    const [approvalState, setApprovalState] = useState<Record<number, boolean>>({});

    const pageSize = 10;

    const records = useMemo<PendingPermission[]>(() => {
        if (simulateNoData) {
            return [];
        }

        return mockPccnetData.slice(0, 22).map((row, index) => ({
            id: row.id,
            displayName: row.displayName,
            userPrincipalName: row.userPrincipalName,
            role: index % 5 === 0 ? 'admin' : 'user',
            birthday: `200${index % 10}-0${(index % 8) + 1}-1${index % 9}`,
            sex: index % 2 === 0 ? 'Female' : 'Male',
            contactNumber: `09${String(70 + index).padStart(2, '0')}${String(1234567 + index).padStart(7, '0')}`,
            address: seededAddress[index % seededAddress.length],
            createdAt: `2026-03-${String((index % 20) + 1).padStart(2, '0')} 08:${String((index * 3) % 60).padStart(2, '0')}`,
            updatedAt: `2026-03-${String((index % 20) + 1).padStart(2, '0')} 12:${String((index * 5) % 60).padStart(2, '0')}`,
            approved: false,
        }));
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

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

    const pageRows = useMemo(() => {
        const start = (page - 1) * pageSize;
        return filtered.slice(start, start + pageSize);
    }, [filtered, page]);

    const counters = useMemo(() => {
        const users = decorated.filter((row) => row.role === 'user').length;
        const admins = decorated.filter((row) => row.role === 'admin').length;
        const approved = decorated.filter((row) => row.approved).length;
        const pending = decorated.length - approved;

        return { users, admins, approved, pending };
    }, [decorated]);

    const approveRecord = (id: number) => {
        setApprovalState((prev) => ({
            ...prev,
            [id]: true,
        }));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Permissions" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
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
                                                    className="inline-flex cursor-pointer items-center gap-1 rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7] transition hover:border-[#F5BB78]/55"
                                                    onClick={() => approveRecord(row.id)}
                                                >
                                                    <ShieldCheck className="h-3 w-3" />
                                                    Approve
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
                            onFirst={() => setPage(1)}
                            onPrev={() => setPage((prev) => Math.max(1, prev - 1))}
                            onNext={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                            onLast={() => setPage(totalPages)}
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
