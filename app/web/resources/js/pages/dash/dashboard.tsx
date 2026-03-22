import { Head, Link, usePage } from '@inertiajs/react';
import { Database, Sparkles, Table2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import DashLoadingPanel from '@/components/dash-loading-panel';
import DevToolOverlay from '@/components/dev-tool-overlay';
import { fetchDashPage } from '@/features/dash/api';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
    },
];

export default function Dashboard() {
    const { auth } = usePage().props;
    const isSuperadmin = auth.user.role === 'superadmin';
    const [stats, setStats] = useState({
        accounts: 0,
        pendingPermissions: 0,
        archives: 0,
        sanitizeRuns: 0,
    });
    const [loadError, setLoadError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [analytics, setAnalytics] = useState<{
        predicted_next_cycle_risky: number;
        a3_ratio: number;
        source: string;
    }>({
        predicted_next_cycle_risky: 0,
        a3_ratio: 0,
        source: 'fallback',
    });

    useEffect(() => {
        let cancelled = false;

        Promise.all([
            fetchDashPage('/dash/data/accounts', { per_page: 1 }),
            isSuperadmin
                ? fetchDashPage('/dash/data/permissions', { per_page: 1, status: 'pending' })
                : Promise.resolve({ total: 0 }),
            fetchDashPage('/dash/data/archives', { per_page: 1 }),
            fetchDashPage('/dash/data/sanitize-runs', { per_page: 1 }),
            fetch('/dash/data/analytics-summary', {
                headers: { Accept: 'application/json' },
            }).then((response) => {
                if (!response.ok) {
                    throw new Error('Failed analytics summary');
                }

                return response.json() as Promise<{
                    predicted_next_cycle_risky?: number;
                    a3_ratio?: number;
                    source?: string;
                }>;
            }),
        ])
            .then(([accounts, permissions, archives, sanitizeRuns, summary]) => {
                if (cancelled) {
                    return;
                }

                setStats({
                    accounts: accounts.total,
                    pendingPermissions: permissions.total,
                    archives: archives.total,
                    sanitizeRuns: sanitizeRuns.total,
                });
                setLoadError(null);
                setAnalytics({
                    predicted_next_cycle_risky: Number(summary.predicted_next_cycle_risky ?? 0),
                    a3_ratio: Number(summary.a3_ratio ?? 0),
                    source: summary.source ?? 'fallback',
                });
                setIsLoading(false);
            })
            .catch(() => {
                if (cancelled) {
                    return;
                }

                setLoadError('Failed to load dashboard metrics from database.');
                setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [isSuperadmin]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            {isLoading ? (
                <div className="flex min-h-[calc(100vh-10rem)] flex-1 items-center justify-center p-4 sm:p-6">
                    <DashLoadingPanel
                        title="Loading dashboard metrics"
                        description="Preparing account, archive, permission, and sanitize totals from the live backend."
                    />
                </div>
            ) : (
                <div className="flex min-h-[calc(100vh-10rem)] flex-1 items-center justify-center p-4 sm:p-6">
                    <section className="w-full max-w-3xl rounded-3xl border border-[#E4BEB9]/20 bg-[#353436]/30 p-7 text-center shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-[18px] sm:p-10">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">PCCNET Analytics Dashboard</p>
                        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-4xl">
                            Welcome, {auth.user.name}.
                        </h1>
                        <p className="mx-auto mt-3 max-w-xl text-sm text-[#E4BEB9] sm:text-base">
                            This landing page now includes Python-generated insight signals from imported CSV archives.
                        </p>

                        <div className="mt-4 grid gap-2 text-left sm:grid-cols-2">
                            <div className="rounded-lg border border-[#F5BB78]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#E4BEB9]">
                                Accounts: <span className="text-[#FFF4D7]">{stats.accounts}</span>
                            </div>
                            <div className="rounded-lg border border-[#F5BB78]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#E4BEB9]">
                                Pending approvals: <span className="text-[#FFF4D7]">{stats.pendingPermissions}</span>
                            </div>
                            <div className="rounded-lg border border-[#F5BB78]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#E4BEB9]">
                                Archived CSVs: <span className="text-[#FFF4D7]">{stats.archives}</span>
                            </div>
                            <div className="rounded-lg border border-[#F5BB78]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#E4BEB9]">
                                Sanitize runs: <span className="text-[#FFF4D7]">{stats.sanitizeRuns}</span>
                            </div>
                        </div>

                        <div className="mt-3 grid gap-2 text-left sm:grid-cols-2">
                            <div className="rounded-lg border border-[#F5BB78]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#E4BEB9]">
                                Predicted next-cycle risky accounts:{' '}
                                <span className="text-[#FFF4D7]">{analytics.predicted_next_cycle_risky}</span>
                            </div>
                            <div className="rounded-lg border border-[#F5BB78]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#E4BEB9]">
                                A3 license ratio: <span className="text-[#FFF4D7]">{analytics.a3_ratio}%</span>
                            </div>
                        </div>

                        <p className="mt-2 text-xs text-[#E4BEB9]">Analytics source: {analytics.source}</p>
                        {loadError && <p className="mt-3 text-xs text-[#F5BB78]">{loadError}</p>}

                        <div className="mt-7 grid gap-3 sm:grid-cols-3">
                            <Link
                                href="/dash/accounts"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E4BEB9]/25 bg-[#1F1F22]/45 px-4 py-3 text-sm font-medium text-[#FFF4D7] transition hover:border-[#F5BB78]/50 hover:text-[#FFF4D7]"
                            >
                                <Table2 className="h-4 w-4 text-[#F5BB78]" />
                                Accounts
                            </Link>
                            <Link
                                href="/dash/sanitize"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E4BEB9]/25 bg-[#1F1F22]/45 px-4 py-3 text-sm font-medium text-[#FFF4D7] transition hover:border-[#F5BB78]/50 hover:text-[#FFF4D7]"
                            >
                                <Sparkles className="h-4 w-4 text-[#F5BB78]" />
                                Sanitize
                            </Link>
                            <Link
                                href="/dash/migrate"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E4BEB9]/25 bg-[#1F1F22]/45 px-4 py-3 text-sm font-medium text-[#FFF4D7] transition hover:border-[#F5BB78]/50 hover:text-[#FFF4D7]"
                            >
                                <Database className="h-4 w-4 text-[#F5BB78]" />
                                Migrate
                            </Link>
                        </div>
                    </section>
                </div>
            )}

            <DevToolOverlay title="Dashboard Scenario Controls">
                <p className="text-sm text-[#E4BEB9]">Dashboard is intentionally a placeholder shell for now.</p>
                <p className="text-xs text-[#E4BEB9]">Use this as a stable launchpad while business-specific metrics are finalized.</p>
            </DevToolOverlay>
        </AppLayout>
    );
}
