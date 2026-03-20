import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'New Accounts',
        href: '/dash/new-accounts',
    },
];

export default function NewAccounts() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="New Accounts" />
            <div className="p-4 text-sm text-[#E4BEB9] sm:p-6">New Accounts page scaffolding (WIP).</div>
        </AppLayout>
    );
}
