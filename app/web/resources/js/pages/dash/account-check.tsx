import { Head } from '@inertiajs/react';
import { CheckCircle2, CircleX, ListChecks, Search, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Account Check',
        href: '/dash/account-check',
    },
];

export default function AccountCheck() {
    const checks = [
        {
            id: 'CHK-001',
            name: 'UPN format validation',
            passRate: 99,
            lastRun: '2026-03-20 08:45',
            status: 'healthy',
        },
        {
            id: 'CHK-002',
            name: 'DisplayName consistency',
            passRate: 91,
            lastRun: '2026-03-20 08:45',
            status: 'watch',
        },
        {
            id: 'CHK-003',
            name: 'Department alias check',
            passRate: 88,
            lastRun: '2026-03-20 08:45',
            status: 'watch',
        },
        {
            id: 'CHK-004',
            name: 'Role-license compliance',
            passRate: 83,
            lastRun: '2026-03-20 08:45',
            status: 'critical',
        },
        {
            id: 'CHK-005',
            name: 'Dormant account threshold',
            passRate: 95,
            lastRun: '2026-03-20 08:45',
            status: 'healthy',
        },
    ];

    const queue = [
        {
            id: 'ACC-1112',
            user: 'Nia Aquino',
            issue: 'Title-Department mismatch',
            severity: 'medium',
            owner: 'Data QA',
        },
        {
            id: 'ACC-2219',
            user: 'Marco Javier',
            issue: 'Duplicate account signature',
            severity: 'high',
            owner: 'IAM Team',
        },
        {
            id: 'ACC-9823',
            user: 'No Name',
            issue: 'Missing first and last name',
            severity: 'high',
            owner: 'Registrar',
        },
        {
            id: 'ACC-3321',
            user: 'Rhea Santos',
            issue: 'Inactive over 120 days',
            severity: 'medium',
            owner: 'Security Ops',
        },
        {
            id: 'ACC-7764',
            user: 'Jules Mateo',
            issue: 'A1 seat with advanced apps enabled',
            severity: 'critical',
            owner: 'License Admin',
        },
    ];

    const [search, setSearch] = useState('');
    const [severityFilter, setSeverityFilter] = useState('all');

    const filteredQueue = useMemo(() => {
        return queue.filter((entry) => {
            const text = `${entry.user} ${entry.id} ${entry.issue}`.toLowerCase();
            const matchesSearch = text.includes(search.toLowerCase());
            const matchesSeverity =
                severityFilter === 'all' ? true : entry.severity === severityFilter;
            return matchesSearch && matchesSeverity;
        });
    }, [queue, search, severityFilter]);

    const healthyCount = checks.filter((item) => item.status === 'healthy').length;
    const watchCount = checks.filter((item) => item.status === 'watch').length;
    const criticalCount = checks.filter((item) => item.status === 'critical').length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Account Check" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                <section className="animate-[fadeIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">
                        Account Integrity
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Validate identity records before automation and policy actions.
                    </h1>
                </section>

                <section className="animate-[slideUp_0.55s_ease-out] grid gap-3 sm:grid-cols-3">
                    <article className="rounded-xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-4 backdrop-blur-md">
                        <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Healthy checks</p>
                        <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7]">{healthyCount}</p>
                        <p className="mt-2 text-xs text-[#E4BEB9]">Validation checks passing baseline</p>
                    </article>
                    <article className="rounded-xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-4 backdrop-blur-md">
                        <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Watchlist checks</p>
                        <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7]">{watchCount}</p>
                        <p className="mt-2 text-xs text-[#F5BB78]">Trending toward thresholds</p>
                    </article>
                    <article className="rounded-xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-4 backdrop-blur-md">
                        <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Critical checks</p>
                        <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7]">{criticalCount}</p>
                        <p className="mt-2 text-xs text-[#E4BEB9]">Require immediate remediation</p>
                    </article>
                </section>

                <section className="animate-[slideIn_0.65s_ease-out] grid gap-4 xl:grid-cols-5">
                    <article className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg xl:col-span-2">
                        <div className="mb-3 inline-flex items-center gap-2 text-[#FFF4D7]">
                            <ListChecks className="h-4 w-4 text-[#F5BB78]" aria-hidden="true" />
                            <h2 className="text-lg font-semibold">Check Registry</h2>
                        </div>
                        <div className="space-y-2.5">
                            {checks.map((item) => (
                                <div
                                    key={item.id}
                                    className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/30 p-3"
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-medium text-[#FFF4D7]">{item.name}</p>
                                            <p className="text-xs text-[#E4BEB9]">{item.id}</p>
                                        </div>
                                        <span className="rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                            {item.passRate}%
                                        </span>
                                    </div>
                                    <p className="mt-2 text-xs text-[#E4BEB9]">Last run: {item.lastRun}</p>
                                </div>
                            ))}
                        </div>
                    </article>

                    <article className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg xl:col-span-3">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h2 className="text-lg font-semibold text-[#FFF4D7]">Remediation queue</h2>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <label className="relative">
                                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#E4BEB9]" />
                                    <input
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                        placeholder="Search queue"
                                        className="rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 py-2 pr-3 pl-9 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                    />
                                </label>
                                <select
                                    value={severityFilter}
                                    onChange={(event) => setSeverityFilter(event.target.value)}
                                    className="rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                >
                                    <option value="all">All severities</option>
                                    <option value="critical">Critical</option>
                                    <option value="high">High</option>
                                    <option value="medium">Medium</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4BEB9]/20">
                            <table className="min-w-full text-left text-sm">
                                <thead className="bg-[#1F1F22]/65 text-[11px] uppercase tracking-widest text-[#E4BEB9]">
                                    <tr>
                                        <th className="px-4 py-3">Account</th>
                                        <th className="px-4 py-3">Issue</th>
                                        <th className="px-4 py-3">Severity</th>
                                        <th className="px-4 py-3">Owner</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredQueue.map((entry) => (
                                        <tr key={entry.id} className="border-t border-[#E4BEB9]/15 text-[#FFF4D7]">
                                            <td className="px-4 py-3">
                                                <p>{entry.user}</p>
                                                <p className="text-xs text-[#E4BEB9]">{entry.id}</p>
                                            </td>
                                            <td className="px-4 py-3">{entry.issue}</td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex rounded border border-[#F5BB78]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#F5BB78]">
                                                    {entry.severity}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-[#E4BEB9]">{entry.owner}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-4 flex flex-wrap gap-2">
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110"
                            >
                                <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                                Run Full Account Audit
                            </button>
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#E4BEB9] transition hover:border-[#E4BEB9]/60"
                            >
                                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                                Auto-resolve Safe Findings
                            </button>
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#F5BB78]/35 px-3 py-2 text-sm text-[#F5BB78] transition hover:border-[#F5BB78]/60"
                            >
                                <CircleX className="h-4 w-4" aria-hidden="true" />
                                Escalate Critical Queue
                            </button>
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
