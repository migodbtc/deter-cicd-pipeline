import { Head } from '@inertiajs/react';
import { AlertTriangle, Globe, Search, ShieldCheck, ShieldX, TimerReset } from 'lucide-react';
import { useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Risky Users',
        href: '/dash/risky-users',
    },
];

export default function RiskyUsers() {
    const riskFeed = [
        {
            id: 'RSK-1093',
            user: 'Marco Javier',
            upn: 'marco.javier@pccnet.edu',
            riskLevel: 'high',
            source: 'Impossible travel',
            location: 'Singapore',
            observedAt: '2026-03-20 07:11',
            state: 'open',
        },
        {
            id: 'RSK-1094',
            user: 'Rhea Santos',
            upn: 'rhea.santos@pccnet.edu',
            riskLevel: 'medium',
            source: 'Anonymous IP',
            location: 'Metro Manila',
            observedAt: '2026-03-20 06:52',
            state: 'watch',
        },
        {
            id: 'RSK-1095',
            user: 'Jan Reyes',
            upn: 'jan.reyes@pccnet.edu',
            riskLevel: 'low',
            source: 'Atypical sign-in pattern',
            location: 'Quezon City',
            observedAt: '2026-03-20 05:39',
            state: 'monitoring',
        },
        {
            id: 'RSK-1096',
            user: 'Nia Aquino',
            upn: 'nia.aquino@pccnet.edu',
            riskLevel: 'high',
            source: 'Leaked credentials',
            location: 'Unknown',
            observedAt: '2026-03-20 05:11',
            state: 'open',
        },
        {
            id: 'RSK-1097',
            user: 'Alyssa Dela Cruz',
            upn: 'alyssa.delacruz@pccnet.edu',
            riskLevel: 'medium',
            source: 'Malware-linked token',
            location: 'Makati',
            observedAt: '2026-03-20 04:42',
            state: 'watch',
        },
    ];

    const [query, setQuery] = useState('');
    const [level, setLevel] = useState('all');
    const [state, setState] = useState('all');

    const visibleRows = useMemo(() => {
        return riskFeed.filter((row) => {
            const text = `${row.user} ${row.upn} ${row.source} ${row.location}`.toLowerCase();
            const matchesText = text.includes(query.toLowerCase());
            const matchesLevel = level === 'all' ? true : row.riskLevel === level;
            const matchesState = state === 'all' ? true : row.state === state;
            return matchesText && matchesLevel && matchesState;
        });
    }, [riskFeed, query, level, state]);

    const high = riskFeed.filter((item) => item.riskLevel === 'high').length;
    const medium = riskFeed.filter((item) => item.riskLevel === 'medium').length;
    const low = riskFeed.filter((item) => item.riskLevel === 'low').length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Risky Users" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                <section className="animate-[fadeIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">
                        Risk Monitoring
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Investigate Entra risk signals and close exposure windows fast.
                    </h1>
                </section>

                <section className="grid gap-4 lg:grid-cols-2">
                    <article className="animate-[slideUp_0.55s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg sm:p-6">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">Live risk feed (mock)</h2>
                        <div className="grid gap-2 sm:grid-cols-3">
                            <label className="relative">
                                <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#E4BEB9]" />
                                <input
                                    value={query}
                                    onChange={(event) => setQuery(event.target.value)}
                                    placeholder="Search risky users"
                                    className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 py-2 pr-3 pl-9 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                />
                            </label>
                            <select
                                value={level}
                                onChange={(event) => setLevel(event.target.value)}
                                className="rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                            >
                                <option value="all">All levels</option>
                                <option value="high">High</option>
                                <option value="medium">Medium</option>
                                <option value="low">Low</option>
                            </select>
                            <select
                                value={state}
                                onChange={(event) => setState(event.target.value)}
                                className="rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                            >
                                <option value="all">All states</option>
                                <option value="open">Open</option>
                                <option value="watch">Watch</option>
                                <option value="monitoring">Monitoring</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4BEB9]/20">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-[#1F1F22]/65 text-[11px] uppercase tracking-widest text-[#E4BEB9]">
                                <tr>
                                    <th className="px-4 py-3">Identity</th>
                                    <th className="px-4 py-3">Signal</th>
                                    <th className="px-4 py-3">Location</th>
                                    <th className="px-4 py-3">Risk</th>
                                    <th className="px-4 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {visibleRows.map((row) => (
                                    <tr key={row.id} className="border-t border-[#E4BEB9]/15 text-[#FFF4D7]">
                                        <td className="px-4 py-3">
                                            <p>{row.user}</p>
                                            <p className="text-xs text-[#E4BEB9]">{row.upn}</p>
                                        </td>
                                        <td className="px-4 py-3">{row.source}</td>
                                        <td className="px-4 py-3 text-[#E4BEB9]">{row.location}</td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex rounded border border-[#F5BB78]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#F5BB78]">
                                                {row.riskLevel}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                                {row.state}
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
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110 sm:text-sm"
                        >
                            <ShieldX className="h-4 w-4" aria-hidden="true" />
                            Force Reset
                        </button>
                        <button
                            type="button"
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E4BEB9]/35 px-2.5 py-2 text-xs text-[#E4BEB9] transition hover:border-[#E4BEB9]/60 sm:text-sm"
                        >
                            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                            Mark Reviewed
                        </button>
                        <button
                            type="button"
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#F5BB78]/35 px-2.5 py-2 text-xs text-[#F5BB78] transition hover:border-[#F5BB78]/60 sm:text-sm"
                        >
                            <TimerReset className="h-4 w-4" aria-hidden="true" />
                            Re-run Detection
                        </button>
                        <button
                            type="button"
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E4BEB9]/25 px-2.5 py-2 text-xs text-[#FFF4D7] transition hover:border-[#F5BB78]/45 sm:text-sm"
                        >
                            <Globe className="h-4 w-4" aria-hidden="true" />
                            Export Feed
                        </button>
                    </div>

                    <div className="mt-3 inline-flex items-center gap-2 text-xs text-[#E4BEB9]">
                        <AlertTriangle className="h-3.5 w-3.5 text-[#F5BB78]" aria-hidden="true" />
                        Data shown is mock data for dashboard prototyping.
                    </div>
                    </article>

                    <aside className="animate-[slideIn_0.65s_ease-out] grid gap-4">
                        <section className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg">
                            <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Risk pressure</p>
                            <div className="mt-4 space-y-3">
                                <div className="rounded-lg bg-[#1F1F22]/40 p-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-[#FFF4D7]">High</span>
                                        <span className="text-lg font-semibold text-[#F5BB78]">{high}</span>
                                    </div>
                                    <div className="mt-2 h-2 rounded bg-[#131314]">
                                        <div className="h-full rounded bg-[#BF1D1D]" style={{ width: `${Math.min(100, high * 25)}%` }} />
                                    </div>
                                </div>
                                <div className="rounded-lg bg-[#1F1F22]/40 p-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-[#FFF4D7]">Medium</span>
                                        <span className="text-lg font-semibold text-[#F5BB78]">{medium}</span>
                                    </div>
                                    <div className="mt-2 h-2 rounded bg-[#131314]">
                                        <div className="h-full rounded bg-[#F5BB78]" style={{ width: `${Math.min(100, medium * 25)}%` }} />
                                    </div>
                                </div>
                                <div className="rounded-lg bg-[#1F1F22]/40 p-3">
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-[#FFF4D7]">Low</span>
                                        <span className="text-lg font-semibold text-[#F5BB78]">{low}</span>
                                    </div>
                                    <div className="mt-2 h-2 rounded bg-[#131314]">
                                        <div className="h-full rounded bg-[#E4BEB9]" style={{ width: `${Math.min(100, low * 25)}%` }} />
                                    </div>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg">
                            <h3 className="text-sm font-semibold uppercase tracking-widest text-[#E4BEB9]">Geo watch</h3>
                            <div className="mt-3 space-y-2 text-sm">
                                {['Singapore', 'Unknown', 'Metro Manila', 'Makati'].map((place) => (
                                    <div key={place} className="flex items-center justify-between rounded-lg bg-[#1F1F22]/35 px-3 py-2">
                                        <span className="text-[#FFF4D7]">{place}</span>
                                        <Globe className="h-4 w-4 text-[#F5BB78]" aria-hidden="true" />
                                    </div>
                                ))}
                            </div>
                        </section>
                    </aside>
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
