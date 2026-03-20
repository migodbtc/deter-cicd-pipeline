import { Head } from '@inertiajs/react';
import { CloudCog, DatabaseZap, LineChart, Workflow } from 'lucide-react';
import { PlaceholderPattern } from '@/components/ui/placeholder-pattern';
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
    const highlights = [
        {
            title: 'Workflow Integrity',
            detail: 'GitHub Actions pipeline health and deployment readiness.',
            icon: Workflow,
        },
        {
            title: 'Cloud Topology',
            detail: 'Azure service orchestration and virtual network baseline.',
            icon: CloudCog,
        },
        {
            title: 'Data Operations',
            detail: 'Placeholder ingestion, clean-up, and analytics preparation.',
            icon: DatabaseZap,
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                <section className="animate-[fadeIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">
                        Deployment Command Center
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Kinetic infrastructure view across CI/CD, cloud, and data flow.
                    </h1>
                </section>

                <div className="grid auto-rows-min gap-4 md:grid-cols-3">
                    {highlights.map((item, index) => (
                        <div
                            key={item.title}
                            className="animate-[slideUp_0.55s_ease-out] rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/25 p-5 text-[#E4BEB9] backdrop-blur-md"
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div className="mb-3 inline-flex rounded-lg border border-[#F5BB78]/35 bg-[#1F1F22]/35 p-2 text-[#F5BB78]">
                                <item.icon className="h-4 w-4" aria-hidden="true" />
                            </div>
                            <h2 className="text-base font-semibold text-[#FFF4D7]">
                                {item.title}
                            </h2>
                            <p className="mt-2 text-sm leading-6">{item.detail}</p>
                        </div>
                    ))}
                </div>

                <div className="animate-[slideIn_0.7s_ease-out] relative min-h-[72vh] flex-1 overflow-hidden rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 backdrop-blur-lg md:min-h-min">
                    <PlaceholderPattern className="absolute inset-0 size-full stroke-[#E4BEB9]/18" />
                    <div className="absolute inset-x-0 top-0 flex items-center justify-between border-b border-[#E4BEB9]/15 bg-[#1F1F22]/35 px-5 py-3 text-sm">
                        <div className="inline-flex items-center gap-2 text-[#FFF4D7]">
                            <LineChart className="h-4 w-4 text-[#F5BB78]" aria-hidden="true" />
                            Live Analytics Workspace
                        </div>
                        <span className="text-xs text-[#E4BEB9]">Preview Surface</span>
                    </div>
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
