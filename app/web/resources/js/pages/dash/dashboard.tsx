import { Head, Link, usePage } from '@inertiajs/react';
import { Database, Sparkles, Table2 } from 'lucide-react';
import DevToolOverlay from '@/components/dev-tool-overlay';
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="flex min-h-[calc(100vh-10rem)] flex-1 items-center justify-center p-4 sm:p-6">
                <section className="w-full max-w-3xl rounded-3xl border border-[#E4BEB9]/20 bg-[#353436]/30 p-7 text-center shadow-[0_20px_60px_rgba(0,0,0,0.35)] backdrop-blur-[18px] sm:p-10">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">PCCNET Analytics Dashboard</p>
                    <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-4xl">
                        Welcome, {auth.user.name}.
                    </h1>
                    <p className="mx-auto mt-3 max-w-xl text-sm text-[#E4BEB9] sm:text-base">
                        This is the new landing placeholder while Accounts, Sanitize, and Migrate are being iterated for final production flow.
                    </p>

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

            <DevToolOverlay title="Dashboard Scenario Controls">
                <p className="text-sm text-[#E4BEB9]">Dashboard is intentionally a placeholder shell for now.</p>
                <p className="text-xs text-[#E4BEB9]">Use this as a stable launchpad while business-specific metrics are finalized.</p>
            </DevToolOverlay>
        </AppLayout>
    );
}
