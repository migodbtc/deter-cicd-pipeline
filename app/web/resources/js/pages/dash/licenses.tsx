import { Head } from '@inertiajs/react';
import { BadgeCheck, Layers2, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Licenses',
        href: '/dash/licenses',
    },
];

export default function Licenses() {
    const skuRows = [
        {
            id: 1,
            sku: 'Microsoft 365 A1',
            code: 'A1',
            assigned: 986,
            active: 912,
            idle30d: 74,
            policyMatch: 95,
        },
        {
            id: 2,
            sku: 'Microsoft 365 A3',
            code: 'A3',
            assigned: 638,
            active: 603,
            idle30d: 35,
            policyMatch: 89,
        },
        {
            id: 3,
            sku: 'Power Apps',
            code: 'PAPP',
            assigned: 211,
            active: 138,
            idle30d: 73,
            policyMatch: 86,
        },
        {
            id: 4,
            sku: 'Power Automate',
            code: 'PAUTO',
            assigned: 127,
            active: 94,
            idle30d: 33,
            policyMatch: 83,
        },
        {
            id: 5,
            sku: 'Fabric Free',
            code: 'FAB',
            assigned: 91,
            active: 63,
            idle30d: 28,
            policyMatch: 78,
        },
    ];

    const departmentLens = [
        { department: 'Senior High School', a1: 226, a3: 110, extra: 42 },
        { department: 'Junior High School', a1: 208, a3: 96, extra: 24 },
        { department: 'Elementary', a1: 192, a3: 89, extra: 20 },
        { department: 'Faculty', a1: 107, a3: 147, extra: 41 },
        { department: 'Admin Office', a1: 39, a3: 127, extra: 34 },
    ];

    const [query, setQuery] = useState('');
    const [focus, setFocus] = useState('all');

    const filteredRows = useMemo(() => {
        return skuRows.filter((row) => {
            const text = `${row.sku} ${row.code}`.toLowerCase();
            const matchText = text.includes(query.toLowerCase());
            const matchFocus =
                focus === 'all'
                    ? true
                    : focus === 'high-utilization'
                      ? row.active / row.assigned >= 0.85
                      : row.idle30d > 50;
            return matchText && matchFocus;
        });
    }, [skuRows, query, focus]);

    const totalAssigned = skuRows.reduce((sum, item) => sum + item.assigned, 0);
    const totalIdle = skuRows.reduce((sum, item) => sum + item.idle30d, 0);
    const avgPolicy = Math.round(
        skuRows.reduce((sum, item) => sum + item.policyMatch, 0) / skuRows.length,
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Licenses" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                <section className="animate-[fadeIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">
                        License Intelligence
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        SKU distribution, utilization, and policy alignment in one view.
                    </h1>
                </section>

                <section className="animate-[slideUp_0.55s_ease-out] grid gap-3 sm:grid-cols-3">
                    <article className="rounded-xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-4 backdrop-blur-md">
                        <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Assigned seats</p>
                        <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7]">
                            {totalAssigned.toLocaleString()}
                        </p>
                        <p className="mt-2 text-xs text-[#E4BEB9]">Across all monitored SKUs</p>
                    </article>
                    <article className="rounded-xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-4 backdrop-blur-md">
                        <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Idle over 30 days</p>
                        <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7]">
                            {totalIdle.toLocaleString()}
                        </p>
                        <p className="mt-2 text-xs text-[#F5BB78]">Reassignment candidates</p>
                    </article>
                    <article className="rounded-xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-4 backdrop-blur-md">
                        <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Policy match rate</p>
                        <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7]">
                            {avgPolicy}%
                        </p>
                        <p className="mt-2 text-xs text-[#E4BEB9]">Role and SKU compatibility score</p>
                    </article>
                </section>

                <section className="animate-[slideIn_0.65s_ease-out] grid gap-4 xl:grid-cols-5">
                    <article className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg xl:col-span-3">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h2 className="text-lg font-semibold text-[#FFF4D7]">SKU performance matrix</h2>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <label className="relative">
                                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#E4BEB9]" />
                                    <input
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        placeholder="Find SKU"
                                        className="rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 py-2 pr-3 pl-9 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                    />
                                </label>
                                <select
                                    value={focus}
                                    onChange={(event) => setFocus(event.target.value)}
                                    className="rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                >
                                    <option value="all">All SKUs</option>
                                    <option value="high-utilization">High utilization</option>
                                    <option value="reclaimable">Reclaimable pool</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4BEB9]/20">
                            <table className="min-w-full text-left text-sm">
                                <thead className="bg-[#1F1F22]/65 text-[11px] uppercase tracking-widest text-[#E4BEB9]">
                                    <tr>
                                        <th className="px-4 py-3">SKU</th>
                                        <th className="px-4 py-3">Assigned</th>
                                        <th className="px-4 py-3">Active</th>
                                        <th className="px-4 py-3">Idle 30d</th>
                                        <th className="px-4 py-3">Policy Match</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredRows.map((row) => (
                                        <tr key={row.id} className="border-t border-[#E4BEB9]/15 text-[#FFF4D7]">
                                            <td className="px-4 py-3">
                                                <p className="font-medium">{row.sku}</p>
                                                <p className="text-xs text-[#E4BEB9]">{row.code}</p>
                                            </td>
                                            <td className="px-4 py-3">{row.assigned.toLocaleString()}</td>
                                            <td className="px-4 py-3 text-[#F5BB78]">
                                                {row.active.toLocaleString()}
                                            </td>
                                            <td className="px-4 py-3">{row.idle30d.toLocaleString()}</td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                                    {row.policyMatch}%
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </article>

                    <article className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg xl:col-span-2">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">Department lens</h2>
                        <div className="mt-4 space-y-3">
                            {departmentLens.map((row) => {
                                const total = row.a1 + row.a3 + row.extra;
                                const a1 = Math.round((row.a1 / total) * 100);
                                const a3 = Math.round((row.a3 / total) * 100);
                                return (
                                    <div
                                        key={row.department}
                                        className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/30 p-3"
                                    >
                                        <p className="text-sm font-medium text-[#FFF4D7]">{row.department}</p>
                                        <p className="mt-1 text-xs text-[#E4BEB9]">
                                            A1 {row.a1} | A3 {row.a3} | Add-ons {row.extra}
                                        </p>
                                        <div className="mt-2 h-2 overflow-hidden rounded bg-[#131314]">
                                            <div className="flex h-full w-full">
                                                <div
                                                    className="h-full bg-[#F5BB78]"
                                                    style={{ width: `${a1}%` }}
                                                />
                                                <div
                                                    className="h-full bg-[#BF1D1D]"
                                                    style={{ width: `${a3}%` }}
                                                />
                                                <div
                                                    className="h-full bg-[#E4BEB9]"
                                                    style={{ width: `${100 - a1 - a3}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-5 grid gap-2">
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110"
                            >
                                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                                Run Policy Alignment Pass
                            </button>
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#E4BEB9] transition hover:border-[#E4BEB9]/60"
                            >
                                <Layers2 className="h-4 w-4" aria-hidden="true" />
                                Export SKU Breakdown
                            </button>
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#F5BB78]/35 px-3 py-2 text-sm text-[#F5BB78] transition hover:border-[#F5BB78]/60"
                            >
                                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                                Reclaim Idle Seats
                            </button>
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E4BEB9]/20 px-3 py-2 text-sm text-[#FFF4D7] transition hover:border-[#F5BB78]/40"
                            >
                                <Sparkles className="h-4 w-4" aria-hidden="true" />
                                Generate Optimization Suggestions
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
