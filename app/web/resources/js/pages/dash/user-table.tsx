import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'User Table',
        href: '/dash/user-table',
    },
];

export default function UserTable() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Table" />
            <div className="p-4 text-sm text-[#E4BEB9] sm:p-6">User Table page scaffolding (WIP).</div>
        </AppLayout>
    );
}
