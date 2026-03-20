import { Head } from '@inertiajs/react';
import { CircleCheck, FilePlus2, Search, Sparkles, UserPlus, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'New Accounts',
        href: '/dash/new-accounts',
    },
];

export default function NewAccounts() {
    const intake = [
        {
            id: 'NEW-2401',
            name: 'Lena Ortega',
            upn: 'lena.ortega@pccnet.edu',
            department: 'Senior High School',
            role: 'Student',
            source: 'Registrar import',
            status: 'validated',
        },
        {
            id: 'NEW-2402',
            name: 'Troy Mendoza',
            upn: 'troy.mendoza@pccnet.edu',
            department: 'Junior High School',
            role: 'Student',
            source: 'Registrar import',
            status: 'needs-review',
        },
        {
            id: 'NEW-2403',
            name: 'Celine Tan',
            upn: 'celine.tan@pccnet.edu',
            department: 'Faculty',
            role: 'Instructor',
            source: 'HR onboarding',
            status: 'validated',
        },
        {
            id: 'NEW-2404',
            name: 'Myles Diaz',
            upn: 'myles.diaz@pccnet.edu',
            department: 'Elementary',
            role: 'Student',
            source: 'Registrar import',
            status: 'draft',
        },
        {
            id: 'NEW-2405',
            name: 'Ari Flores',
            upn: 'ari.flores@pccnet.edu',
            department: 'Admin Office',
            role: 'Staff',
            source: 'HR onboarding',
            status: 'needs-review',
        },
        {
            id: 'NEW-2406',
            name: 'Yani Cruz',
            upn: 'yani.cruz@pccnet.edu',
            department: 'College',
            role: 'Student',
            source: 'Portal registration',
            status: 'validated',
        },
    ];

    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const rows = useMemo(() => {
        return intake.filter((entry) => {
            const text = `${entry.id} ${entry.name} ${entry.upn} ${entry.department} ${entry.source}`.toLowerCase();
            const matchesText = text.includes(query.toLowerCase());
            const matchesStatus =
                statusFilter === 'all' ? true : entry.status === statusFilter;
            return matchesText && matchesStatus;
        });
    }, [intake, query, statusFilter]);

    const validated = intake.filter((item) => item.status === 'validated').length;
    const review = intake.filter((item) => item.status === 'needs-review').length;
    const draft = intake.filter((item) => item.status === 'draft').length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New Accounts" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                <section className="animate-[fadeIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">
                        New Account Intake
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Review incoming identities and publish them into active directories.
                    </h1>
                </section>

                <section className="grid gap-4 xl:grid-cols-2">
                    <article className="animate-[slideIn_0.65s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg sm:p-6">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">Onboarding pipeline</h2>
                        <div className="mt-4 space-y-3">
                            <div className="rounded-xl border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-4">
                                <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Validated</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{validated}</p>
                                <div className="mt-2 h-2 rounded bg-[#131314]">
                                    <div className="h-full rounded bg-[#F5BB78]" style={{ width: `${Math.min(100, validated * 18)}%` }} />
                                </div>
                            </div>
                            <div className="rounded-xl border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-4">
                                <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Needs review</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{review}</p>
                                <div className="mt-2 h-2 rounded bg-[#131314]">
                                    <div className="h-full rounded bg-[#BF1D1D]" style={{ width: `${Math.min(100, review * 25)}%` }} />
                                </div>
                            </div>
                            <div className="rounded-xl border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-4">
                                <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Draft</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{draft}</p>
                                <div className="mt-2 h-2 rounded bg-[#131314]">
                                    <div className="h-full rounded bg-[#E4BEB9]" style={{ width: `${Math.min(100, draft * 25)}%` }} />
                                </div>
                            </div>
                        </div>

                        <div className="mt-5 grid gap-2">
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110"
                            >
                                <UserPlus className="h-4 w-4" aria-hidden="true" />
                                Provision Validated
                            </button>
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#E4BEB9] transition hover:border-[#E4BEB9]/60"
                            >
                                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                                Create Draft Batch
                            </button>
                        </div>
                    </article>

                    <article className="animate-[slideUp_0.55s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg sm:p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">Intake feed</h2>
                        <div className="grid gap-2 sm:grid-cols-2">
                            <label className="relative">
                                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#E4BEB9]" />
                                <input
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder="Search new accounts"
                                    className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 py-2 pr-3 pl-9 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                />
                            </label>
                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                                className="rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                            >
                                <option value="all">All statuses</option>
                                <option value="validated">Validated</option>
                                <option value="needs-review">Needs review</option>
                                <option value="draft">Draft</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4BEB9]/20">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-[#1F1F22]/65 text-[11px] uppercase tracking-widest text-[#E4BEB9]">
                                <tr>
                                    <th className="px-4 py-3">Identity</th>
                                    <th className="px-4 py-3">Department</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Source</th>
                                    <th className="px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((row) => (
                                    <tr key={row.id} className="border-t border-[#E4BEB9]/15 text-[#FFF4D7]">
                                        <td className="px-4 py-3">
                                            <p>{row.name}</p>
                                            <p className="text-xs text-[#E4BEB9]">{row.upn}</p>
                                        </td>
                                        <td className="px-4 py-3">{row.department}</td>
                                        <td className="px-4 py-3 text-[#F5BB78]">{row.role}</td>
                                        <td className="px-4 py-3 text-[#E4BEB9]">{row.source}</td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                                {row.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                        <button
                            type="button"
                            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#F5BB78]/35 px-3 py-2 text-sm text-[#F5BB78] transition hover:border-[#F5BB78]/60"
                        >
                            <CircleCheck className="h-4 w-4" aria-hidden="true" />
                            Approve Selected
                        </button>
                        <button
                            type="button"
                            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E4BEB9]/25 px-3 py-2 text-sm text-[#FFF4D7] transition hover:border-[#F5BB78]/45"
                        >
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            Reject Invalid Rows
                        </button>
                    </div>

                    <div className="mt-3 inline-flex items-center gap-2 text-xs text-[#E4BEB9]">
                        <Sparkles className="h-3.5 w-3.5 text-[#F5BB78]" aria-hidden="true" />
                        Mock onboarding stream for UI and flow validation.
                    </div>
                    </article>
                </section>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(14px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(18px); }
                    to { opacity: 1; transform: translateX(0); }
                }
            `}</style>
        </AppLayout>
    );
}
