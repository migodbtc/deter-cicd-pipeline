import { Head } from '@inertiajs/react';
import { CheckCircle2, Eraser, Filter, Search, WandSparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Data Cleaning',
        href: '/dash/data-cleaning',
    },
];

export default function DataCleaning() {
    const issues = [
        {
            key: 'missing',
            title: 'Missing Name Fields',
            count: 84,
            detail: 'First or last name is blank and needs reconstruction from display name.',
            impact: 'High',
        },
        {
            key: 'dup',
            title: 'Duplicate Accounts',
            count: 27,
            detail: 'Same person appears under multiple UPN variants or ID formats.',
            impact: 'Medium',
        },
        {
            key: 'mismatch',
            title: 'License-Title Mismatch',
            count: 119,
            detail: 'Assigned SKU does not align with role/title policy.',
            impact: 'Critical',
        },
        {
            key: 'junk',
            title: 'Junk Department Labels',
            count: 53,
            detail: 'Department values contain aliases, typos, or legacy markers.',
            impact: 'Medium',
        },
    ];

    const previewRows = [
        {
            id: 1,
            rawDepartment: 'SHS',
            normalizedDepartment: 'Senior High School',
            rawLicenses: 'A3,PowerApps, Fabric',
            parsedLicenses: 'A3 + Power Apps + Fabric',
            status: 'normalized',
        },
        {
            id: 2,
            rawDepartment: 'JHS - Main',
            normalizedDepartment: 'Junior High School',
            rawLicenses: 'A1',
            parsedLicenses: 'A1',
            status: 'clean',
        },
        {
            id: 3,
            rawDepartment: 'Elem.',
            normalizedDepartment: 'Elementary',
            rawLicenses: 'A1 +Power Automate',
            parsedLicenses: 'A1 + Power Automate',
            status: 'normalized',
        },
        {
            id: 4,
            rawDepartment: 'Admin',
            normalizedDepartment: 'Admin Office',
            rawLicenses: 'A3 + Fabric + Unknown',
            parsedLicenses: 'A3 + Fabric',
            status: 'flagged',
        },
        {
            id: 5,
            rawDepartment: 'sr high school',
            normalizedDepartment: 'Senior High School',
            rawLicenses: 'A1+A3',
            parsedLicenses: 'A1 + A3',
            status: 'normalized',
        },
        {
            id: 6,
            rawDepartment: 'College Dept',
            normalizedDepartment: 'College',
            rawLicenses: 'A3',
            parsedLicenses: 'A3',
            status: 'clean',
        },
    ];

    const ruleLibrary = [
        {
            name: 'Department Alias Map',
            description: 'SHS -> Senior High School, JHS -> Junior High School, Elem. -> Elementary',
            active: true,
        },
        {
            name: 'License Token Splitter',
            description: 'Splits comma/plus-delimited license text and normalizes canonical names.',
            active: true,
        },
        {
            name: 'Role-License Policy Check',
            description: 'Flags accounts where title policy and assigned SKU diverge.',
            active: true,
        },
        {
            name: 'Null Name Recovery',
            description: 'Attempts to derive first/last names from displayName and UPN fallback.',
            active: false,
        },
    ];

    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');

    const preview = useMemo(() => {
        return previewRows.filter((row) => {
            const haystack = `${row.rawDepartment} ${row.normalizedDepartment} ${row.rawLicenses} ${row.parsedLicenses}`.toLowerCase();
            const matchesText = haystack.includes(query.toLowerCase());
            const matchesStatus =
                statusFilter === 'all' ? true : row.status === statusFilter;
            return matchesText && matchesStatus;
        });
    }, [previewRows, query, statusFilter]);

    const estimatedAfter = {
        missing: 24,
        duplicates: 11,
        mismatches: 46,
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Data Cleaning" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                <section className="animate-[fadeIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">
                        Data Quality Pipeline
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Normalize names, departments, and license strings before policy checks.
                    </h1>
                    <p className="mt-3 max-w-2xl text-sm text-[#E4BEB9] sm:text-base">
                        Mock workflow for the cleaning stage: identify anomalies, apply deterministic
                        mapping rules, and preview transformed records.
                    </p>
                </section>

                <section className="animate-[slideUp_0.55s_ease-out] grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {issues.map((issue) => (
                        <article
                            key={issue.key}
                            className="rounded-xl border border-[#E4BEB9]/20 bg-[#353436]/22 p-4 backdrop-blur-md"
                        >
                            <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">
                                {issue.title}
                            </p>
                            <p className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7]">
                                {issue.count}
                            </p>
                            <p className="mt-2 text-xs text-[#E4BEB9]">{issue.detail}</p>
                            <p className="mt-3 text-[11px] uppercase tracking-[0.08em] text-[#F5BB78]">
                                {issue.impact} impact
                            </p>
                        </article>
                    ))}
                </section>

                <section className="animate-[slideIn_0.65s_ease-out] grid gap-4 xl:grid-cols-5">
                    <article className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg xl:col-span-3">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <h2 className="text-lg font-semibold text-[#FFF4D7]">
                                Transformation preview
                            </h2>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <label className="relative">
                                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#E4BEB9]" />
                                    <input
                                        value={query}
                                        onChange={(event) => setQuery(event.target.value)}
                                        placeholder="Search preview rows"
                                        className="rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 py-2 pr-3 pl-9 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                    />
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value)}
                                    className="rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                >
                                    <option value="all">All statuses</option>
                                    <option value="clean">Clean</option>
                                    <option value="normalized">Normalized</option>
                                    <option value="flagged">Flagged</option>
                                </select>
                            </div>
                        </div>

                        <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4BEB9]/20">
                            <table className="min-w-full text-left text-sm">
                                <thead className="bg-[#1F1F22]/65 text-[11px] uppercase tracking-widest text-[#E4BEB9]">
                                    <tr>
                                        <th className="px-4 py-3">Raw Department</th>
                                        <th className="px-4 py-3">Normalized</th>
                                        <th className="px-4 py-3">Raw Licenses</th>
                                        <th className="px-4 py-3">Parsed Licenses</th>
                                        <th className="px-4 py-3">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {preview.map((row) => (
                                        <tr key={row.id} className="border-t border-[#E4BEB9]/15 text-[#FFF4D7]">
                                            <td className="px-4 py-3">{row.rawDepartment}</td>
                                            <td className="px-4 py-3 text-[#F5BB78]">
                                                {row.normalizedDepartment}
                                            </td>
                                            <td className="px-4 py-3">{row.rawLicenses}</td>
                                            <td className="px-4 py-3 text-[#E4BEB9]">
                                                {row.parsedLicenses}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex items-center rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                                    {row.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </article>

                    <article className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg xl:col-span-2">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">Rule Library</h2>
                        <div className="mt-4 space-y-2.5">
                            {ruleLibrary.map((rule) => (
                                <div
                                    key={rule.name}
                                    className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/30 p-3"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="text-sm font-medium text-[#FFF4D7]">{rule.name}</p>
                                        <span className="text-[10px] uppercase tracking-[0.08em] text-[#F5BB78]">
                                            {rule.active ? 'enabled' : 'draft'}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-xs text-[#E4BEB9]">{rule.description}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-5 rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-4">
                            <p className="text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">
                                Simulated run result
                            </p>
                            <div className="mt-3 space-y-1 text-sm text-[#FFF4D7]">
                                <p className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 text-[#F5BB78]" aria-hidden="true" />
                                    Missing names: 84 to {estimatedAfter.missing}
                                </p>
                                <p className="flex items-center gap-2">
                                    <Filter className="h-4 w-4 text-[#F5BB78]" aria-hidden="true" />
                                    Duplicate candidates: 27 to {estimatedAfter.duplicates}
                                </p>
                                <p className="flex items-center gap-2">
                                    <WandSparkles className="h-4 w-4 text-[#F5BB78]" aria-hidden="true" />
                                    License mismatches: 119 to {estimatedAfter.mismatches}
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#F5BB78]/40 px-3 py-2 text-sm text-[#FFF4D7] transition hover:border-[#F5BB78]/70"
                            >
                                <Eraser className="h-4 w-4" aria-hidden="true" />
                                Clean All Previewed
                            </button>
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E4BEB9]/30 px-3 py-2 text-sm text-[#E4BEB9] transition hover:border-[#E4BEB9]/60"
                            >
                                Export Diff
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
