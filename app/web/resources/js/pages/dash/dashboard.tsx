import { Head } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    Building2,
    ChartPie,
    Clock3,
    RefreshCw,
    ShieldAlert,
    Sparkles,
    Users,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
    },
];

export default function Dashboard() {
    const stats = {
        totalAccounts: 1624,
        a1Count: 986,
        a3Count: 638,
        missingRequiredCount: 73,
        duplicateCount: 29,
        licenseUpgradeCandidates: 146,
        riskyUsersCount: 17,
        resetRequests24h: 38,
        pipelineFreshnessMinutes: 12,
        automationSuccessRate: 97,
    };

    const topDepartments = [
        { name: 'Senior High School', count: 338 },
        { name: 'Junior High School', count: 304 },
        { name: 'Elementary', count: 281 },
        { name: 'Faculty', count: 254 },
        { name: 'Admin Office', count: 166 },
    ];

    const maxDepartmentCount = Math.max(...topDepartments.map((d) => d.count));
    const totalLicenses = stats.a1Count + stats.a3Count;
    const a1Pct = Math.round((stats.a1Count / totalLicenses) * 100);
    const a3Pct = 100 - a1Pct;
    const donutRadius = 52;
    const donutCircumference = 2 * Math.PI * donutRadius;
    const a1Dash = (a1Pct / 100) * donutCircumference;
    const a3Dash = donutCircumference - a1Dash;

    const cards = [
        {
            title: 'Total Accounts',
            value: stats.totalAccounts.toLocaleString(),
            detail: 'Student + Faculty records',
            icon: Users,
        },
        {
            title: 'Missing Required Fields',
            value: stats.missingRequiredCount.toLocaleString(),
            detail: 'Needs profile cleanup',
            icon: AlertTriangle,
            badge: 'Needs review',
        },
        {
            title: 'Duplicate Accounts',
            value: stats.duplicateCount.toLocaleString(),
            detail: 'Possible merge candidates',
            icon: Sparkles,
        },
        {
            title: 'A1 -> A3 Candidates',
            value: stats.licenseUpgradeCandidates.toLocaleString(),
            detail: 'Students eligible for upgrade',
            icon: ChartPie,
        },
        {
            title: 'Risky Users',
            value: stats.riskyUsersCount.toLocaleString(),
            detail: 'From latest Entra risky-signin CSV',
            icon: ShieldAlert,
            badge: 'Last 7 days',
        },
        {
            title: 'Password Reset Requests',
            value: stats.resetRequests24h.toLocaleString(),
            detail: 'Last 24 hours across all departments',
            icon: RefreshCw,
        },
        {
            title: 'Pipeline Freshness',
            value: `${stats.pipelineFreshnessMinutes} min`,
            detail: 'Dashboard-only metric: time since latest ingestion batch',
            icon: Clock3,
            badge: 'Dashboard only',
        },
        {
            title: 'Automation Success Rate',
            value: `${stats.automationSuccessRate}%`,
            detail: 'Dashboard-only metric: latest 7-day workflow execution score',
            icon: Activity,
            badge: 'Dashboard only',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                <section className="animate-[fadeIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">
                        PCCNET Analytics
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Account health snapshot for licensing, cleanup, and risk review.
                    </h1>
                </section>

                <div className="grid auto-rows-min gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {cards.map((item, index) => (
                        <article
                            key={item.title}
                            className="animate-[slideUp_0.55s_ease-out] rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/25 p-5 text-[#E4BEB9] backdrop-blur-md"
                            style={{ animationDelay: `${index * 80}ms` }}
                        >
                            <div className="mb-4 flex items-start justify-between">
                                <div className="inline-flex rounded-lg border border-[#F5BB78]/35 bg-[#1F1F22]/35 p-2 text-[#F5BB78]">
                                    <item.icon className="h-4 w-4" aria-hidden="true" />
                                </div>
                                {item.badge && (
                                    <span className="rounded-md border border-[#F5BB78]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#F5BB78]">
                                        {item.badge}
                                    </span>
                                )}
                            </div>
                            <p className="text-[11px] uppercase tracking-[0.13em] text-[#E4BEB9]">
                                {item.title}
                            </p>
                            <p className="mt-2 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7]">
                                {item.value}
                            </p>
                            <p className="mt-2 text-sm">{item.detail}</p>
                        </article>
                    ))}
                </div>

                <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
                    <section className="animate-[slideIn_0.65s_ease-out] rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                        <div className="mb-5 flex items-center justify-between">
                            <p className="text-[11px] uppercase tracking-[0.13em] text-[#E4BEB9]">
                                A1 vs A3 Split
                            </p>
                            <span className="text-xs text-[#E4BEB9]">{totalLicenses.toLocaleString()} accounts</span>
                        </div>

                        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                            <div className="relative h-36 w-36">
                                <svg
                                    viewBox="0 0 128 128"
                                    className="h-full w-full -rotate-90"
                                    role="img"
                                    aria-label="A1 versus A3 distribution"
                                >
                                    <circle
                                        cx="64"
                                        cy="64"
                                        r={donutRadius}
                                        fill="none"
                                        stroke="rgba(228,190,185,0.18)"
                                        strokeWidth="16"
                                    />
                                    <circle
                                        cx="64"
                                        cy="64"
                                        r={donutRadius}
                                        fill="none"
                                        stroke="#F5BB78"
                                        strokeWidth="16"
                                        strokeDasharray={`${a1Dash} ${donutCircumference - a1Dash}`}
                                        strokeLinecap="round"
                                    />
                                    <circle
                                        cx="64"
                                        cy="64"
                                        r={donutRadius}
                                        fill="none"
                                        stroke="#BF1D1D"
                                        strokeWidth="16"
                                        strokeDasharray={`${a3Dash} ${donutCircumference - a3Dash}`}
                                        strokeDashoffset={-a1Dash}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center rounded-full">
                                    <div className="rounded-full border border-[#E4BEB9]/20 bg-[#1F1F22]/55 px-3 py-1.5 text-center">
                                        <p className="text-[10px] uppercase tracking-widest text-[#E4BEB9]">Split</p>
                                        <p className="text-sm font-semibold text-[#FFF4D7]">
                                            {a1Pct}% / {a3Pct}%
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="w-full space-y-3">
                                <div className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-3">
                                    <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">A1 Licenses</p>
                                    <p className="mt-1 text-xl font-semibold text-[#FFF4D7]">{stats.a1Count.toLocaleString()} ({a1Pct}%)</p>
                                </div>
                                <div className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-3">
                                    <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">A3 Licenses</p>
                                    <p className="mt-1 text-xl font-semibold text-[#FFF4D7]">{stats.a3Count.toLocaleString()} ({a3Pct}%)</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="animate-[slideIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                        <div className="mb-5 inline-flex items-center gap-2 text-[#FFF4D7]">
                            <Building2 className="h-4 w-4 text-[#F5BB78]" aria-hidden="true" />
                            <p className="text-[11px] uppercase tracking-[0.13em] text-[#E4BEB9]">
                                Top Departments by User Count
                            </p>
                        </div>

                        <div className="space-y-4">
                            {topDepartments.map((department) => (
                                <div key={department.name}>
                                    <div className="mb-1.5 flex items-center justify-between text-sm">
                                        <span className="text-[#FFF4D7]">{department.name}</span>
                                        <span className="text-[#E4BEB9]">{department.count}</span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded bg-[#1F1F22]/65">
                                        <div
                                            className="h-full rounded bg-[#F5BB78]"
                                            style={{
                                                width: `${Math.round((department.count / maxDepartmentCount) * 100)}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                </div>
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
