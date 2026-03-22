import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CircleHelp,
    Copy,
    Eye,
    EyeOff,
    Filter,
    Search,
    ShieldAlert,
    Table,
    Users,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import DashLoadingPanel from '@/components/dash-loading-panel';
import DataTablePagination from '@/components/data-table-pagination';
import DevToolOverlay from '@/components/dev-tool-overlay';
import { hasDepartmentAlias, isA1StudentCandidate, maskPassword } from '@/features/dash/accounts-utils';
import { fetchDashPage } from '@/features/dash/api';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Accounts',
        href: '/dash/accounts',
    },
];

type TabKey = 'index' | 'licenses' | 'anomalies' | 'duplicates';

type AccountRecordApi = {
    id: number;
    display_name: string | null;
    user_principal_name: string | null;
    first_name: string | null;
    last_name: string | null;
    title: string | null;
    department: string | null;
    licenses: string | null;
    password: string | null;
    risk_flag: boolean;
    blocked: boolean;
    is_duplicate: boolean;
};

type AccountRow = {
    id: number;
    displayName: string;
    userPrincipalName: string;
    firstName: string;
    lastName: string;
    title: string;
    department: string;
    licenses: string;
    password: string;
    risky: boolean;
    blocked: boolean;
    isDuplicate: boolean;
    incomplete: boolean;
    departmentAlias: boolean;
    upgradeCandidate: boolean;
};

const tabLabels: Record<TabKey, string> = {
    index: 'Index',
    licenses: 'Licenses',
    anomalies: 'Anomalies',
    duplicates: 'Duplicates',
};

export default function Accounts() {
    const [activeTab, setActiveTab] = useState<TabKey>('index');
    const [search, setSearch] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('all');
    const [licenseFilter, setLicenseFilter] = useState('all');
    const [titleFilter, setTitleFilter] = useState('all');
    const [visiblePasswords, setVisiblePasswords] = useState<Record<number, boolean>>({});

    const [simulateNoData, setSimulateNoData] = useState(false);
    const [simulateCleanedData, setSimulateCleanedData] = useState(false);
    const [dbRows, setDbRows] = useState<AccountRow[]>([]);
    const [hasLoadedOnce, setHasLoadedOnce] = useState(false);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRows, setTotalRows] = useState(0);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        if (simulateNoData) {
            setDbRows([]);
            setIsLoading(false);
            setLoadError(null);

            return () => {
                cancelled = true;
            };
        }

        setIsLoading(true);
        setLoadError(null);

        fetchDashPage<AccountRecordApi>('/dash/data/accounts', {
            per_page: 10,
            page,
            tab: activeTab,
            search,
            department: departmentFilter,
            title: titleFilter,
            license: licenseFilter,
        })
            .then((payload) => {
                if (cancelled) {
                    return;
                }

                const mapped = payload.data.map((row) => {
                    const displayName = row.display_name ?? '';
                    const userPrincipalName = row.user_principal_name ?? '';
                    const firstName = row.first_name ?? '';
                    const lastName = row.last_name ?? '';
                    const title = row.title ?? '';
                    const department = row.department ?? '';
                    const licenses = row.licenses ?? '';
                    const incomplete =
                        !displayName.trim() ||
                        !userPrincipalName.trim() ||
                        !firstName.trim() ||
                        !lastName.trim() ||
                        !title.trim() ||
                        !department.trim() ||
                        !licenses.trim();

                    const departmentAlias = hasDepartmentAlias(department);
                    const rowBase = {
                        id: row.id,
                        displayName,
                        userPrincipalName,
                        firstName,
                        lastName,
                        title,
                        department,
                        licenses,
                        password: row.password ?? '',
                        risky: Boolean(row.risk_flag),
                        blocked: Boolean(row.blocked),
                        isDuplicate: Boolean(row.is_duplicate),
                        incomplete,
                        departmentAlias,
                        upgradeCandidate: false,
                    };

                    return {
                        ...rowBase,
                        upgradeCandidate: isA1StudentCandidate(rowBase),
                    };
                });

                setDbRows(mapped);
                setTotalPages(Math.max(1, payload.last_page));
                setTotalRows(payload.total);
                setIsLoading(false);
                setHasLoadedOnce(true);
            })
            .catch(() => {
                if (cancelled) {
                    return;
                }

                setDbRows([]);
                setTotalPages(1);
                setTotalRows(0);
                setLoadError('Failed to load account records from the database.');
                setIsLoading(false);
                setHasLoadedOnce(true);
            });

        return () => {
            cancelled = true;
        };
    }, [
        activeTab,
        departmentFilter,
        licenseFilter,
        page,
        search,
        simulateNoData,
        titleFilter,
    ]);

    const rawData = simulateNoData ? [] : dbRows;

    const decorated = useMemo(() => {
        return rawData.map((row) => ({
            ...row,
            risky: simulateCleanedData ? false : row.risky,
            blocked: simulateCleanedData ? false : row.blocked,
            duplicate: row.isDuplicate,
        }));
    }, [rawData, simulateCleanedData]);

    const departments = useMemo(
        () => ['all', ...new Set(rawData.map((row) => row.department || 'Unknown'))],
        [rawData],
    );

    const titles = useMemo(
        () => ['all', ...new Set(rawData.map((row) => row.title || 'Unknown'))],
        [rawData],
    );

    const licenseKinds = ['all', 'A1', 'A3', 'Power Automate', 'Power Apps', 'Fabric'];

    const pageRows = decorated;

    const toFirstPage = () => setPage(1);
    const toPreviousPage = () => setPage((prev) => Math.max(1, prev - 1));
    const toNextPage = () => setPage((prev) => Math.min(totalPages, prev + 1));
    const toLastPage = () => setPage(totalPages);

    const metrics = useMemo(() => {
        const total = totalRows;
        const upgradeCandidates = decorated.filter((row) => row.upgradeCandidate).length;
        const risky = decorated.filter((row) => row.risky).length;
        const duplicates = decorated.filter((row) => row.duplicate).length;
        const incomplete = decorated.filter((row) => row.incomplete || row.departmentAlias).length;

        return { total, upgradeCandidates, risky, duplicates, incomplete };
    }, [decorated]);

    const safeCell = (value: string, issue: boolean) => {
        if (simulateCleanedData) {
            return value || 'N/A';
        }

        return !value || issue ? '??' : value;
    };

    if (isLoading && !simulateNoData && !hasLoadedOnce) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Accounts" />
                <div className="flex h-full min-h-[70vh] flex-1 items-center justify-center p-6">
                    <DashLoadingPanel
                        title="Loading account records"
                        description="Streaming account rows, anomaly markers, and duplicate signals from your live dataset."
                    />
                </div>
            </AppLayout>
        );
    }

    if (!rawData.length) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Accounts" />
                <div className="flex h-full flex-1 items-center justify-center p-6">
                    <section className="w-full max-w-2xl rounded-2xl border border-[#F5BB78]/35 bg-[#353436]/30 p-8 text-center backdrop-blur-xl">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">No account data loaded</p>
                        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7]">
                            Accounts view needs a migrated CSV archive first.
                        </h1>
                        <p className="mt-3 text-sm text-[#E4BEB9]">
                            Importing from the migrate feature unlocks accounts, sanitize, and anomaly tracking pages.
                        </p>
                        <Link
                            href="/dash/migrate"
                            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110"
                        >
                            Open Migrate
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Link>
                    </section>
                </div>

                <DevToolOverlay title="Accounts Scenario Controls">
                    <label className="flex items-center justify-between gap-3">
                        <span>Simulate no uploaded data</span>
                        <input
                            type="checkbox"
                            checked={simulateNoData}
                            onChange={(event) => setSimulateNoData(event.target.checked)}
                        />
                    </label>
                </DevToolOverlay>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Accounts" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                {loadError && (
                    <section className="rounded-xl border border-[#BF1D1D]/55 bg-[#692121]/35 px-4 py-3 text-sm text-[#FFF4D7]">
                        {loadError}
                    </section>
                )}
                <section className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">Accounts Core</p>
                            <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                                Unified accounts workspace for licensing, anomalies, and duplicate checks.
                            </h1>
                        </div>
                        <span className="rounded border border-[#F5BB78]/35 px-3 py-1 text-xs uppercase tracking-[0.08em] text-[#F5BB78]">
                            10 rows per page
                        </span>
                    </div>
                </section>

                <section className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <Users className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{metrics.total}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Total Accounts</p>
                    </article>
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <Filter className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{metrics.upgradeCandidates}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">A1 to A3</p>
                    </article>
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <ShieldAlert className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{metrics.risky}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Risky or Blocked</p>
                    </article>
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <Copy className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{metrics.duplicates}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Duplicates</p>
                    </article>
                    <article className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/42 px-4 py-3 text-left">
                        <AlertTriangle className="h-4 w-4 text-[#F5BB78]" />
                        <p className="mt-2 text-2xl font-semibold text-[#FFF4D7]">{metrics.incomplete}</p>
                        <p className="mt-1 text-[11px] uppercase tracking-[0.08em] text-[#E4BEB9]">Cleaning Gaps</p>
                    </article>
                </section>

                <section className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                    <div className="mb-4 flex flex-wrap gap-2">
                        <div className="group relative">
                            <button
                                type="button"
                                className="inline-flex h-9 w-9 cursor-help items-center justify-center rounded-lg border border-[#E4BEB9]/35 bg-[#1F1F22]/40 text-[#E4BEB9]"
                                aria-label="Tab helper"
                            >
                                <CircleHelp className="h-4 w-4" />
                            </button>
                            <div className="pointer-events-none absolute top-11 left-0 z-20 w-64 rounded-lg border border-[#E4BEB9]/25 bg-[#131314]/95 p-2 text-xs leading-relaxed text-[#E4BEB9] opacity-0 shadow-[0_18px_35px_rgba(0,0,0,0.35)] transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
                                Tabs keep one dataset but focus each workflow: full index, licenses, anomalies, and duplicates.
                            </div>
                        </div>
                        {(Object.keys(tabLabels) as TabKey[]).map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => {
                                    setActiveTab(tab);
                                    setPage(1);
                                }}
                                className={`cursor-pointer rounded-lg px-3 py-2 text-sm transition ${
                                    activeTab === tab
                                        ? 'border border-[#F5BB78]/50 bg-[#1F1F22]/60 text-[#FFF4D7]'
                                        : 'border border-[#E4BEB9]/25 bg-[#1F1F22]/30 text-[#E4BEB9] hover:border-[#E4BEB9]/45'
                                }`}
                            >
                                {tabLabels[tab]}
                            </button>
                        ))}
                    </div>

                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                        <label className="relative">
                            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#E4BEB9]" />
                            <input
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search display name or UPN"
                                className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 py-2 pr-3 pl-9 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                            />
                        </label>

                        <select
                            value={departmentFilter}
                            onChange={(event) => {
                                setDepartmentFilter(event.target.value);
                                setPage(1);
                            }}
                            className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                        >
                            {departments.map((dept) => (
                                <option key={dept} value={dept}>
                                    {dept === 'all' ? 'All departments' : dept}
                                </option>
                            ))}
                        </select>

                        <select
                            value={licenseFilter}
                            onChange={(event) => {
                                setLicenseFilter(event.target.value);
                                setPage(1);
                            }}
                            className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                        >
                            {licenseKinds.map((license) => (
                                <option key={license} value={license}>
                                    {license === 'all' ? 'All license types' : license}
                                </option>
                            ))}
                        </select>

                        <select
                            value={titleFilter}
                            onChange={(event) => {
                                setTitleFilter(event.target.value);
                                setPage(1);
                            }}
                            className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                        >
                            {titles.map((title) => (
                                <option key={title} value={title}>
                                    {title === 'all' ? 'All titles' : title}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4BEB9]/20">
                        <table className="min-w-full text-left text-sm">
                            <thead className="bg-[#1F1F22]/65 text-[11px] uppercase tracking-widest text-[#E4BEB9]">
                                <tr>
                                    <th className="px-4 py-3">Display name</th>
                                    <th className="px-4 py-3">User principal name</th>
                                    <th className="px-4 py-3">First name</th>
                                    <th className="px-4 py-3">Last name</th>
                                    <th className="px-4 py-3">Title</th>
                                    <th className="px-4 py-3">Department</th>
                                    {activeTab === 'licenses' && <th className="px-4 py-3">Licenses</th>}
                                    {activeTab === 'index' && <th className="px-4 py-3">Password</th>}
                                    <th className="px-4 py-3">Signals</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr className="border-t border-[#E4BEB9]/15">
                                        <td colSpan={activeTab === 'index' || activeTab === 'licenses' ? 9 : 8} className="p-4">
                                            <div className="flex min-h-32 items-center justify-center rounded-lg ">
                                                <p className="inline-flex items-center gap-2 text-sm text-[#E4BEB9]">
                                                    <Filter className="h-4 w-4 animate-pulse text-[#F5BB78]" />
                                                    Refreshing table rows...
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : pageRows.map((row) => {
                                    const missing = row.incomplete || row.departmentAlias;

                                    return (
                                        <tr key={row.id} className="border-t border-[#E4BEB9]/15 text-[#FFF4D7]">
                                            <td className="px-4 py-3">{safeCell(row.displayName, missing)}</td>
                                            <td className="px-4 py-3 text-[#E4BEB9]">{safeCell(row.userPrincipalName, missing)}</td>
                                            <td className="px-4 py-3">{safeCell(row.firstName, missing)}</td>
                                            <td className="px-4 py-3">{safeCell(row.lastName, missing)}</td>
                                            <td className="px-4 py-3">{safeCell(row.title, missing)}</td>
                                            <td className="px-4 py-3">{safeCell(row.department, row.departmentAlias || !row.department)}</td>
                                            {activeTab === 'licenses' && (
                                                <td className="px-4 py-3 text-[#F5BB78]">{safeCell(row.licenses, missing)}</td>
                                            )}
                                            {activeTab === 'index' && (
                                                <td className="px-4 py-3">
                                                    <div className="inline-flex items-center gap-2">
                                                        <span className="font-mono text-xs text-[#E4BEB9]">
                                                            {visiblePasswords[row.id]
                                                                ? row.password
                                                                : maskPassword(row.password)}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            className="inline-flex cursor-pointer items-center justify-center rounded border border-[#E4BEB9]/35 p-1 text-[#FFF4D7] hover:border-[#F5BB78]/55"
                                                            aria-label={visiblePasswords[row.id] ? 'Hide password' : 'Show password'}
                                                            onClick={() =>
                                                                setVisiblePasswords((prev) => ({
                                                                    ...prev,
                                                                    [row.id]: !prev[row.id],
                                                                }))
                                                            }
                                                        >
                                                            {visiblePasswords[row.id] ? (
                                                                <EyeOff className="h-3.5 w-3.5" />
                                                            ) : (
                                                                <Eye className="h-3.5 w-3.5" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </td>
                                            )}
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap gap-1.5">
                                                    {row.upgradeCandidate && (
                                                        <span className="inline-flex items-center gap-1 rounded border border-[#F5BB78]/40 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#F5BB78]">
                                                            <Filter className="h-3 w-3" />
                                                            Upgrade
                                                        </span>
                                                    )}
                                                    {row.risky && (
                                                        <span className="inline-flex items-center gap-1 rounded border border-[#BF1D1D]/55 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                                            <ShieldAlert className="h-3 w-3" />
                                                            Risky
                                                        </span>
                                                    )}
                                                    {row.duplicate && (
                                                        <span className="inline-flex items-center gap-1 rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#E4BEB9]">
                                                            <Copy className="h-3 w-3" />
                                                            Duplicate
                                                        </span>
                                                    )}
                                                    {row.blocked && (
                                                        <span className="inline-flex items-center gap-1 rounded border border-[#BF1D1D]/55 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                                            <AlertTriangle className="h-3 w-3" />
                                                            Blocked
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#E4BEB9]">
                        <p>
                            Showing {pageRows.length} of {totalRows} rows in {tabLabels[activeTab]} tab
                        </p>
                        <DataTablePagination
                            page={page}
                            totalPages={totalPages}
                            onFirst={toFirstPage}
                            onPrev={toPreviousPage}
                            onNext={toNextPage}
                            onLast={toLastPage}
                        />
                    </div>
                </section>
            </div>

            <DevToolOverlay title="Accounts Scenario Controls">
                <label className="flex items-center justify-between gap-3">
                    <span>Simulate no uploaded data</span>
                    <input
                        type="checkbox"
                        checked={simulateNoData}
                        onChange={(event) => setSimulateNoData(event.target.checked)}
                    />
                </label>
                <label className="flex items-center justify-between gap-3">
                    <span>Simulate fully cleaned rows</span>
                    <input
                        type="checkbox"
                        checked={simulateCleanedData}
                        onChange={(event) => setSimulateCleanedData(event.target.checked)}
                    />
                </label>
                <p className="inline-flex items-center gap-1 text-xs text-[#E4BEB9]">
                    <Table className="h-3.5 w-3.5 text-[#F5BB78]" />
                    Useful for empty-state, anomaly, and cleanup demos.
                </p>
            </DevToolOverlay>
        </AppLayout>
    );
}
