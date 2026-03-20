import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Licenses',
        href: '/dash/licenses',
    },
];

export default function Licenses() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Licenses" />
            <div className="p-4 text-sm text-[#E4BEB9] sm:p-6">Licenses page scaffolding (WIP).</div>
        </AppLayout>
    );
}
