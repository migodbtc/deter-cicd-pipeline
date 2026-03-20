import { Head } from '@inertiajs/react';
import { AlertTriangle, CopyCheck, Search, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'User Table',
        href: '/dash/user-table',
    },
];

export default function UserTable() {
    const users = [
        { id: 1, displayName: 'Alyssa Dela Cruz', upn: 'alyssa.delacruz@pccnet.edu', first: 'Alyssa', last: 'Dela Cruz', title: 'Student', department: 'Senior High School', licenses: 'A1', missing: false, duplicate: false, mismatch: true },
        { id: 2, displayName: 'Miguel Ramos', upn: 'miguel.ramos@pccnet.edu', first: 'Miguel', last: 'Ramos', title: 'Faculty', department: 'Junior High School', licenses: 'A3 + Power Apps', missing: false, duplicate: false, mismatch: false },
        { id: 3, displayName: 'Jules Mateo', upn: 'jules.mateo@pccnet.edu', first: 'Jules', last: 'Mateo', title: 'Student', department: 'JHS', licenses: 'A1', missing: true, duplicate: false, mismatch: false },
        { id: 4, displayName: 'Ana Torres', upn: 'ana.torres@pccnet.edu', first: 'Ana', last: 'Torres', title: 'Student', department: 'Senior High School', licenses: 'A3 + Fabric', missing: false, duplicate: false, mismatch: false },
        { id: 5, displayName: 'Marco Javier', upn: 'marco.javier@pccnet.edu', first: 'Marco', last: 'Javier', title: 'Student', department: 'Elementary', licenses: 'A1', missing: false, duplicate: true, mismatch: false },
        { id: 6, displayName: 'Marco Javier', upn: 'marco.javier2@pccnet.edu', first: 'Marco', last: 'Javier', title: 'Student', department: 'Elementary', licenses: 'A1', missing: false, duplicate: true, mismatch: false },
        { id: 7, displayName: 'Rhea Santos', upn: 'rhea.santos@pccnet.edu', first: 'Rhea', last: 'Santos', title: 'Admin', department: 'Admin Office', licenses: 'A3 + Power Automate', missing: false, duplicate: false, mismatch: false },
        { id: 8, displayName: 'Paul Gomez', upn: 'paul.gomez@pccnet.edu', first: 'Paul', last: 'Gomez', title: 'Faculty', department: 'Senior High School', licenses: 'A3', missing: false, duplicate: false, mismatch: false },
        { id: 9, displayName: 'No Name', upn: 'noname@pccnet.edu', first: '', last: '', title: 'Student', department: 'Junior High School', licenses: 'A1', missing: true, duplicate: false, mismatch: false },
        { id: 10, displayName: 'Isha Villanueva', upn: 'isha.villanueva@pccnet.edu', first: 'Isha', last: 'Villanueva', title: 'Student', department: 'Senior High School', licenses: 'A1 + Power Apps', missing: false, duplicate: false, mismatch: true },
        { id: 11, displayName: 'Jan Reyes', upn: 'jan.reyes@pccnet.edu', first: 'Jan', last: 'Reyes', title: 'Faculty', department: 'College', licenses: 'A3', missing: false, duplicate: false, mismatch: false },
        { id: 12, displayName: 'Lia Cruz', upn: 'lia.cruz@pccnet.edu', first: 'Lia', last: 'Cruz', title: 'Student', department: 'Senior High School', licenses: 'A1', missing: false, duplicate: false, mismatch: true },
        { id: 13, displayName: 'Omar Flores', upn: 'omar.flores@pccnet.edu', first: 'Omar', last: 'Flores', title: 'Faculty', department: 'Elementary', licenses: 'A3 + Fabric', missing: false, duplicate: false, mismatch: false },
        { id: 14, displayName: 'Nia Aquino', upn: 'nia.aquino@pccnet.edu', first: 'Nia', last: 'Aquino', title: 'Student', department: 'JHS', licenses: 'A1', missing: false, duplicate: false, mismatch: false },
    ];

    const [search, setSearch] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('All');
    const [licenseFilter, setLicenseFilter] = useState('All');
    const [titleFilter, setTitleFilter] = useState('All');
    const [page, setPage] = useState(1);

    const pageSize = 8;

    const departments = useMemo(
        () => ['All', ...Array.from(new Set(users.map((u) => u.department)))],
        [users],
    );

    const titles = useMemo(
        () => ['All', ...Array.from(new Set(users.map((u) => u.title)))],
        [users],
    );

    const licenseTypes = ['All', 'A1', 'A3', 'Power Automate', 'Power Apps', 'Fabric'];

    const filtered = useMemo(() => {
        return users.filter((user) => {
            const text = `${user.displayName} ${user.upn}`.toLowerCase();
            const matchesSearch = text.includes(search.toLowerCase());
            const matchesDepartment =
                departmentFilter === 'All' || user.department === departmentFilter;
            const matchesTitle = titleFilter === 'All' || user.title === titleFilter;
            const matchesLicense =
                licenseFilter === 'All' || user.licenses.includes(licenseFilter);

            return (
                matchesSearch &&
                matchesDepartment &&
                matchesTitle &&
                matchesLicense
            );
        });
    }, [users, search, departmentFilter, titleFilter, licenseFilter]);

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

    const pagedUsers = useMemo(() => {
        const start = (page - 1) * pageSize;
        return filtered.slice(start, start + pageSize);
    }, [filtered, page]);

    const resetPageForFilters = () => setPage(1);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="User Table" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                <section className="animate-[fadeIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">
                        User Directory
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Read-only account table with fast filters and risk flags.
                    </h1>
                </section>

                <section className="animate-[slideIn_0.65s_ease-out] rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                        <label className="relative">
                            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#E4BEB9]" />
                            <input
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    resetPageForFilters();
                                }}
                                placeholder="Search name or UPN"
                                className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 py-2 pr-3 pl-9 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                            />
                        </label>

                        <select
                            value={departmentFilter}
                            onChange={(event) => {
                                setDepartmentFilter(event.target.value);
                                resetPageForFilters();
                            }}
                            className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                        >
                            {departments.map((department) => (
                                <option key={department} value={department}>
                                    {department}
                                </option>
                            ))}
                        </select>

                        <select
                            value={licenseFilter}
                            onChange={(event) => {
                                setLicenseFilter(event.target.value);
                                resetPageForFilters();
                            }}
                            className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                        >
                            {licenseTypes.map((license) => (
                                <option key={license} value={license}>
                                    {license}
                                </option>
                            ))}
                        </select>

                        <select
                            value={titleFilter}
                            onChange={(event) => {
                                setTitleFilter(event.target.value);
                                resetPageForFilters();
                            }}
                            className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                        >
                            {titles.map((title) => (
                                <option key={title} value={title}>
                                    {title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4BEB9]/20">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-[#1F1F22]/65 text-[11px] uppercase tracking-widest text-[#E4BEB9]">
                                <tr>
                                    <th className="px-4 py-3">Display Name</th>
                                    <th className="px-4 py-3">UPN</th>
                                    <th className="px-4 py-3">First</th>
                                    <th className="px-4 py-3">Last</th>
                                    <th className="px-4 py-3">Title</th>
                                    <th className="px-4 py-3">Department</th>
                                    <th className="px-4 py-3">License(s)</th>
                                    <th className="px-4 py-3">Flags</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pagedUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="border-t border-[#E4BEB9]/15 text-[#FFF4D7]"
                                    >
                                        <td className="px-4 py-3">{user.displayName}</td>
                                        <td className="px-4 py-3 text-[#E4BEB9]">{user.upn}</td>
                                        <td className="px-4 py-3">{user.first || '-'}</td>
                                        <td className="px-4 py-3">{user.last || '-'}</td>
                                        <td className="px-4 py-3">{user.title}</td>
                                        <td className="px-4 py-3">{user.department}</td>
                                        <td className="px-4 py-3 text-[#F5BB78]">{user.licenses}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1.5">
                                                {user.missing && (
                                                    <span className="inline-flex items-center gap-1 rounded border border-[#F5BB78]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#F5BB78]">
                                                        <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                                                        Missing
                                                    </span>
                                                )}
                                                {user.duplicate && (
                                                    <span className="inline-flex items-center gap-1 rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#E4BEB9]">
                                                        <CopyCheck className="h-3 w-3" aria-hidden="true" />
                                                        Duplicate
                                                    </span>
                                                )}
                                                {user.mismatch && (
                                                    <span className="inline-flex items-center gap-1 rounded border border-[#BF1D1D]/55 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                                                        License Mismatch
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex flex-col items-start justify-between gap-3 text-sm text-[#E4BEB9] sm:flex-row sm:items-center">
                        <p>
                            Showing {pagedUsers.length} of {filtered.length} filtered accounts
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                className="cursor-pointer rounded-lg border border-[#E4BEB9]/30 px-3 py-1.5 text-[#FFF4D7] disabled:cursor-not-allowed disabled:opacity-50"
                                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                disabled={page === 1}
                            >
                                Previous
                            </button>
                            <span>
                                Page {page} / {totalPages}
                            </span>
                            <button
                                type="button"
                                className="cursor-pointer rounded-lg border border-[#E4BEB9]/30 px-3 py-1.5 text-[#FFF4D7] disabled:cursor-not-allowed disabled:opacity-50"
                                onClick={() =>
                                    setPage((prev) => Math.min(totalPages, prev + 1))
                                }
                                disabled={page === totalPages}
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </section>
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
