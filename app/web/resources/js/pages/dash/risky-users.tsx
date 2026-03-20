import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Risky Users',
        href: '/dash/risky-users',
    },
];

export default function RiskyUsers() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Risky Users" />
            <div className="p-4 text-sm text-[#E4BEB9] sm:p-6">Risky Users page scaffolding (WIP).</div>
        </AppLayout>
    );
}
