import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Account Check',
        href: '/dash/account-check',
    },
];

export default function AccountCheck() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Account Check" />
            <div className="p-4 text-sm text-[#E4BEB9] sm:p-6">Account Check page scaffolding (WIP).</div>
        </AppLayout>
    );
}
