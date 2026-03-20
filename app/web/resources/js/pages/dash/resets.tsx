import { Head } from '@inertiajs/react';
import { KeyRound, RotateCw, Search, ShieldCheck, TriangleAlert, UserCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Resets',
        href: '/dash/resets',
    },
];

export default function Resets() {
    const resetQueue = [
        {
            id: 'RST-1091',
            user: 'Marco Javier',
            upn: 'marco.javier@pccnet.edu',
            trigger: 'Compromised credential signal',
            mode: 'forced',
            status: 'pending',
            requestedAt: '2026-03-20 08:41',
        },
        {
            id: 'RST-1092',
            user: 'Rhea Santos',
            upn: 'rhea.santos@pccnet.edu',
            trigger: 'Manual helpdesk request',
            mode: 'self-service',
            status: 'completed',
            requestedAt: '2026-03-20 08:30',
        },
        {
            id: 'RST-1093',
            user: 'No Name',
            upn: 'noname@pccnet.edu',
            trigger: 'Onboarding policy enforcement',
            mode: 'forced',
            status: 'pending',
            requestedAt: '2026-03-20 08:19',
        },
        {
            id: 'RST-1094',
            user: 'Jan Reyes',
            upn: 'jan.reyes@pccnet.edu',
            trigger: 'MFA mismatch remediation',
            mode: 'guided',
            status: 'in-progress',
            requestedAt: '2026-03-20 08:07',
        },
        {
            id: 'RST-1095',
            user: 'Nia Aquino',
            upn: 'nia.aquino@pccnet.edu',
            trigger: 'Security posture refresh',
            mode: 'self-service',
            status: 'failed',
            requestedAt: '2026-03-20 07:54',
        },
    ];

    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const visibleRows = useMemo(() => {
        return resetQueue.filter((row) => {
            const text = `${row.user} ${row.upn} ${row.id} ${row.trigger}`.toLowerCase();
            const matchesText = text.includes(query.toLowerCase());
            const matchesStatus =
                statusFilter === 'all' ? true : row.status === statusFilter;
            return matchesText && matchesStatus;
        });
    }, [resetQueue, query, statusFilter]);

    const pending = resetQueue.filter((row) => row.status === 'pending').length;
    const failed = resetQueue.filter((row) => row.status === 'failed').length;
    const completed = resetQueue.filter((row) => row.status === 'completed').length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Resets" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                <section className="animate-[fadeIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">
                        Password Resets
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Observe and execute reset operations without losing incident context.
                    </h1>
                </section>

                <section className="grid gap-4 xl:grid-cols-[0.68fr_1.32fr]">
                    <article className="animate-[slideIn_0.65s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg sm:p-6">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">Reset health overview</h2>
                        <div className="mt-4 grid grid-cols-3 gap-2">
                            <div className="rounded-lg bg-[#1F1F22]/40 p-3 text-center">
                                <p className="text-[10px] uppercase tracking-widest text-[#E4BEB9]">Pending</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{pending}</p>
                            </div>
                            <div className="rounded-lg bg-[#1F1F22]/40 p-3 text-center">
                                <p className="text-[10px] uppercase tracking-widest text-[#E4BEB9]">Done</p>
                                <p className="mt-1 text-2xl font-semibold text-[#F5BB78]">{completed}</p>
                            </div>
                            <div className="rounded-lg bg-[#1F1F22]/40 p-3 text-center">
                                <p className="text-[10px] uppercase tracking-widest text-[#E4BEB9]">Failed</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{failed}</p>
                            </div>
                        </div>

                        <div className="mt-5 space-y-2">
                            <button
                                type="button"
                                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110"
                            >
                                <KeyRound className="h-4 w-4" aria-hidden="true" />
                                Force Reset Selected
                            </button>
                            <button
                                type="button"
                                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#E4BEB9] transition hover:border-[#E4BEB9]/60"
                            >
                                <RotateCw className="h-4 w-4" aria-hidden="true" />
                                Retry Failed
                            </button>
                            <button
                                type="button"
                                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#F5BB78]/35 px-3 py-2 text-sm text-[#F5BB78] transition hover:border-[#F5BB78]/60"
                            >
                                <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                                Escalate High Risk
                            </button>
                        </div>
                    </article>

                    <article className="animate-[slideUp_0.55s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg sm:p-6">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h2 className="text-lg font-semibold text-[#FFF4D7]">Live reset stream</h2>
                            <div className="grid gap-2 sm:grid-cols-2">
                                <label className="relative">
                                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#E4BEB9]" />
                                    <input
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        placeholder="Search reset queue"
                                        className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 py-2 pr-3 pl-9 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                    />
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value)}
                                    className="rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                >
                                    <option value="all">All statuses</option>
                                    <option value="pending">Pending</option>
                                    <option value="in-progress">In progress</option>
                                    <option value="completed">Completed</option>
                                    <option value="failed">Failed</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-4 space-y-3">
                            {visibleRows.map((row) => (
                                <div
                                    key={row.id}
                                    className="rounded-xl border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-4"
                                >
                                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p className="font-medium text-[#FFF4D7]">{row.user}</p>
                                            <p className="text-xs text-[#E4BEB9]">{row.upn}</p>
                                        </div>
                                        <span className="inline-flex rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                            {row.status}
                                        </span>
                                    </div>
                                    <p className="mt-2 text-sm text-[#E4BEB9]">{row.trigger}</p>
                                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#F5BB78]">
                                        <span>{row.id}</span>
                                        <span>•</span>
                                        <span>{row.mode}</span>
                                        <span>•</span>
                                        <span>{row.requestedAt}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 inline-flex items-center gap-2 text-xs text-[#E4BEB9]">
                            <ShieldCheck className="h-3.5 w-3.5 text-[#F5BB78]" aria-hidden="true" />
                            Mock data stream for reset-operation prototyping.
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
