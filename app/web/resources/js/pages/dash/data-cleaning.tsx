import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Data Cleaning',
        href: '/dash/data-cleaning',
    },
];

export default function DataCleaning() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Data Cleaning" />
            <div className="p-4 text-sm text-[#E4BEB9] sm:p-6">Data Cleaning page scaffolding (WIP).</div>
        </AppLayout>
    );
}
