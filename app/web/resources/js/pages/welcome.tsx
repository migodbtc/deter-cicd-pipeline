import { Head, Link, usePage } from '@inertiajs/react';
import {
    Activity,
    Bot,
    CheckCircle2,
    DatabaseZap,
    GitBranch,
    Globe,
    Layers,
    Network,
    ShieldCheck,
    Rocket,
    Server,
    Sparkles,
    Table2,
    Workflow,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { fetchDashPage } from '@/features/dash/api';
import { dashboard, login, register } from '@/routes';

const pillars = [
    {
        icon: Rocket,
        title: 'Deployment Spine',
        detail: 'GitHub Actions + Azure Web App container delivery through ACR with reproducible Docker layers.',
    },
    {
        icon: Network,
        title: 'Operational Backbone',
        detail: 'MySQL Flexible Server, Azure Cache for Redis, VNet and private DNS integrated through IaC.',
    },
    {
        icon: Workflow,
        title: 'Engineering Rhythm',
        detail: 'AI-assisted, source-validated, documentation-first iteration with critical checks over blind automation.',
    },
];

const stack = [
    { icon: Server, label: 'Laravel 12' },
    { icon: Globe, label: 'React 19 + Inertia' },
    { icon: Bot, label: 'Vite 7 + Tailwind 4' },
    { icon: GitBranch, label: 'Dockerized Runtime' },
    { icon: DatabaseZap, label: 'Azure IaC (Bicep)' },
];

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage().props;
    const [liveStats, setLiveStats] = useState({
        accounts: 0,
        archives: 0,
        sanitizeRuns: 0,
        pendingPermissions: 0,
        riskyForecast: 0,
    });
    const [statsReady, setStatsReady] = useState(false);
    const isSuperadmin = auth.user?.role === 'superadmin';

    useEffect(() => {
        if (!auth.user) {
            return;
        }

        let cancelled = false;

        Promise.all([
            fetchDashPage('/dash/data/accounts', { per_page: 1 }),
            fetchDashPage('/dash/data/archives', { per_page: 1 }),
            fetchDashPage('/dash/data/sanitize-runs', { per_page: 1 }),
            isSuperadmin
                ? fetchDashPage('/dash/data/permissions', { per_page: 1, status: 'pending' })
                : Promise.resolve({ total: 0 }),
            fetch('/dash/data/analytics-summary', {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            }).then(async (response) => {
                if (!response.ok) {
                    return { predicted_next_cycle_risky: 0 };
                }

                return (await response.json()) as { predicted_next_cycle_risky?: number };
            }),
        ])
            .then(([accounts, archives, sanitizeRuns, permissions, summary]) => {
                if (cancelled) {
                    return;
                }

                setLiveStats({
                    accounts: Number(accounts.total ?? 0),
                    archives: Number(archives.total ?? 0),
                    sanitizeRuns: Number(sanitizeRuns.total ?? 0),
                    pendingPermissions: Number(permissions.total ?? 0),
                    riskyForecast: Number(summary.predicted_next_cycle_risky ?? 0),
                });
                setStatsReady(true);
            })
            .catch(() => {
                if (cancelled) {
                    return;
                }

                setStatsReady(true);
            });

        return () => {
            cancelled = true;
        };
    }, [auth.user, isSuperadmin]);

    return (
        <div className="relative min-h-screen overflow-hidden">
            <Head title="Deter Analytics">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=space-grotesk:400,500,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-36 left-[-10%] h-112 w-md rounded-full bg-[#692121]/35 blur-3xl" />
                <div className="absolute -bottom-28 right-[-8%] h-96 w-96 rounded-full bg-[#684006]/35 blur-3xl" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(245,187,120,0.07),transparent_45%),radial-gradient(circle_at_80%_60%,rgba(191,29,29,0.18),transparent_42%)]" />
            </div>

            <header
                className="fixed top-0 left-0 z-20 w-full bg-transparent px-[max(1rem,calc((100vw-80rem)/2+1rem))] pt-5 pb-4 sm:px-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))] sm:pt-6 sm:pb-5 lg:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] lg:pt-7 lg:pb-6"
            >
                <div className="relative flex w-full items-center justify-between rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/30 px-4 py-2.5 backdrop-blur-[15px] sm:px-5 sm:py-3">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#FFF4D7]">
                        Deter Analytics
                    </p>

                    <nav className="flex items-center gap-2 text-xs sm:gap-3 sm:text-sm">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="cursor-pointer rounded-lg bg-[#353436] px-3 py-1.5 text-[#FFF4D7] transition-all duration-300 hover:bg-[#4A494C] sm:px-5 sm:py-2"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="cursor-pointer rounded-lg border border-[#F5BB78]/55 bg-transparent px-3 py-1.5 text-[#F5BB78] transition-all duration-300 hover:border-[#F5BB78] hover:bg-[#F5BB78]/10 sm:px-5 sm:py-2"
                                >
                                    Log in
                                </Link>
                                {canRegister && (
                                    <Link
                                        href={register()}
                                        className="cursor-pointer rounded-lg px-3 py-1.5 text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition-all duration-300 hover:brightness-110 sm:px-5 sm:py-2"
                                    >
                                        Register
                                    </Link>
                                )}
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main className="relative z-10 w-full max-w-none px-[max(1rem,calc((100vw-80rem)/2+1rem))] pt-26 pb-18 sm:px-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))] sm:pt-30 sm:pb-20 lg:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] lg:pt-34 lg:pb-24">
                <section className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/30 p-7 backdrop-blur-[14px] sm:p-10 lg:p-14 animate-[fadeIn_0.7s_ease-out]">
                    <p className="mb-5 text-[11px] uppercase tracking-[0.16em] text-[#E4BEB9]">Deter Analytics Platform</p>
                    <h1 className="max-w-4xl text-3xl font-bold leading-[0.92] tracking-[-0.04em] text-[#FFF4D7] sm:text-4xl lg:text-6xl">
                        Data operations that breathe.
                        <br />
                        CI/CD, analytics, and cloud delivery in one narrative flow.
                    </h1>
                    <p className="mt-7 max-w-3xl text-sm leading-7 text-[#E4BEB9] sm:text-[15px]">
                        This landing experience is now intentionally long-form: every section has room to explain what is running,
                        what changed, and what is forecast next from your current dashboard data pipeline.
                    </p>
                </section>

                <section className="mt-10 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
                    <article className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/32 p-6 backdrop-blur-lg sm:p-7 animate-[slideUp_0.55s_ease-out]">
                        <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-[#FFF4D7]">
                            <Activity className="h-4 w-4 text-[#F5BB78]" />
                            Live Operations Pulse
                        </h2>
                        <p className="mt-2 text-sm text-[#E4BEB9]">
                            {auth.user
                                ? 'These numbers update from the same dashboard endpoints used inside the app.'
                                : 'Sign in to load real live totals from your dashboard endpoints.'}
                        </p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-lg bg-[#1F1F22]/40 px-4 py-3">
                                <p className="text-[11px] uppercase tracking-[0.09em] text-[#E4BEB9]">Accounts</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{liveStats.accounts}</p>
                            </div>
                            <div className="rounded-lg bg-[#1F1F22]/40 px-4 py-3">
                                <p className="text-[11px] uppercase tracking-[0.09em] text-[#E4BEB9]">Archived CSVs</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{liveStats.archives}</p>
                            </div>
                            <div className="rounded-lg bg-[#1F1F22]/40 px-4 py-3">
                                <p className="text-[11px] uppercase tracking-[0.09em] text-[#E4BEB9]">Sanitize Runs</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{liveStats.sanitizeRuns}</p>
                            </div>
                            <div className="rounded-lg bg-[#1F1F22]/40 px-4 py-3">
                                <p className="text-[11px] uppercase tracking-[0.09em] text-[#E4BEB9]">Forecast Risky Next Cycle</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{liveStats.riskyForecast}</p>
                            </div>
                        </div>
                        {isSuperadmin && (
                            <p className="mt-3 text-xs text-[#E4BEB9]">
                                Superadmin pending approvals: <span className="text-[#FFF4D7]">{liveStats.pendingPermissions}</span>
                            </p>
                        )}
                        {auth.user && !statsReady && <p className="mt-3 text-xs text-[#E4BEB9]">Syncing dashboard-fed counters...</p>}
                    </article>

                    <article className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/30 p-6 backdrop-blur-[15px] sm:p-7 animate-[slideUp_0.65s_ease-out]">
                        <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-[#FFF4D7]">
                            <Layers className="h-4 w-4 text-[#F5BB78]" />
                            Platform Stack
                        </h2>
                        <ul className="mt-4 space-y-2">
                            {stack.map((item) => (
                                <li key={item.label} className="flex items-center gap-3 rounded-lg bg-[#1F1F22]/35 px-4 py-3 text-sm text-[#F5BB78]">
                                    <item.icon className="h-4 w-4 shrink-0 text-[#FFF4D7]" aria-hidden="true" />
                                    <span>{item.label}</span>
                                </li>
                            ))}
                        </ul>
                    </article>
                </section>

                <section className="mt-12 rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/28 p-7 backdrop-blur-[14px] sm:p-10 animate-[slideUp_0.75s_ease-out]">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">Core Pillars</p>
                    <div className="mt-5 grid gap-4 md:grid-cols-3">
                        {pillars.map((pillar, index) => (
                            <article
                                key={pillar.title}
                                className="rounded-xl bg-[#1F1F22]/35 p-5 text-sm leading-6 text-[#E4BEB9]"
                                style={{ animationDelay: `${index * 90}ms` }}
                            >
                                <div className="mb-3 inline-flex rounded-lg bg-[#131314]/65 p-2 text-[#F5BB78]">
                                    <pillar.icon className="h-4 w-4" aria-hidden="true" />
                                </div>
                                <h3 className="mb-2 text-base font-semibold text-[#FFF4D7]">{pillar.title}</h3>
                                <p>{pillar.detail}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <section className="mt-12 grid gap-4 lg:grid-cols-2">
                    <article className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/30 p-6 backdrop-blur-[14px] sm:p-7 animate-[slideUp_0.85s_ease-out]">
                        <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-[#FFF4D7]">
                            <Table2 className="h-4 w-4 text-[#F5BB78]" />
                            Information Architecture
                        </h2>
                        <p className="mt-3 text-sm leading-7 text-[#E4BEB9]">
                            Dashboard metrics feed operational cards, sanitize history tracks data quality passes,
                            migrate controls manage archive lifecycle, and access control keeps permissions workflows
                            exclusive to superadmin responsibilities.
                        </p>
                    </article>

                    <article className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/30 p-6 backdrop-blur-[14px] sm:p-7 animate-[slideUp_0.95s_ease-out]">
                        <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-[#FFF4D7]">
                            <ShieldCheck className="h-4 w-4 text-[#F5BB78]" />
                            Governance Notes
                        </h2>
                        <ul className="mt-3 space-y-2 text-sm text-[#E4BEB9]">
                            <li className="inline-flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#F5BB78]" /> CSRF-protected mutation endpoints for dashboards</li>
                            <li className="inline-flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#F5BB78]" /> Superadmin-only permissions workspace and approval actions</li>
                            <li className="inline-flex items-start gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 text-[#F5BB78]" /> Predictive analytics signal surfaced in both dashboard and landing summaries</li>
                        </ul>
                    </article>
                </section>

                <section className="mt-12 rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/28 p-7 backdrop-blur-[14px] sm:p-10 animate-[slideUp_1.05s_ease-out]">
                    <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-[#FFF4D7]">
                        <Sparkles className="h-4 w-4 text-[#F5BB78]" />
                        Explore Next
                    </h2>
                    <p className="mt-3 max-w-3xl text-sm leading-7 text-[#E4BEB9]">
                        Move from platform narrative into execution: import a messy CSV, run sanitize operations,
                        and confirm resulting metrics from the live dashboard workspace.
                    </p>
                    <div className="mt-6 flex flex-wrap gap-3">
                        {auth.user ? (
                            <>
                                <Link
                                    href={dashboard()}
                                    className="cursor-pointer rounded-lg px-4 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition-all duration-300 hover:brightness-110"
                                >
                                    Open Dashboard
                                </Link>
                                <Link
                                    href="/dash/migrate"
                                    className="cursor-pointer rounded-lg bg-[#353436] px-4 py-2 text-sm text-[#F5BB78] transition-all duration-300 hover:bg-[#4A494C]"
                                >
                                    Open Migrate
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="cursor-pointer rounded-lg border border-[#F5BB78]/55 px-4 py-2 text-sm text-[#F5BB78] transition-all duration-300 hover:bg-[#F5BB78]/10"
                                >
                                    Log in
                                </Link>
                                {canRegister && (
                                    <Link
                                        href={register()}
                                        className="cursor-pointer rounded-lg px-4 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition-all duration-300 hover:brightness-110"
                                    >
                                        Register
                                    </Link>
                                )}
                            </>
                        )}
                    </div>
                </section>
            </main>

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

                .min-h-screen { background-attachment: fixed; }
            `}</style>
        </div>
    );
}
