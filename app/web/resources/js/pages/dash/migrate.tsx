import { Head } from '@inertiajs/react';
import { Archive, Download, FileUp, FileWarning, LoaderCircle, Upload } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import DashLoadingPanel from '@/components/dash-loading-panel';
import DevToolOverlay from '@/components/dev-tool-overlay';
import { fetchDashPage, mutateDashData } from '@/features/dash/api';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import AppLayout from '@/layouts/app-layout';
import { expectedCsvColumns } from '@/data/mock-pccnet';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Migrate',
        href: '/dash/migrate',
    },
];

type ArchiveItem = {
    id: string | number;
    fileName: string;
    fileSize: string;
    uploadedAt: string;
    uploadedBy: string;
    rows: number;
    status: 'accepted' | 'rejected';
};

type CsvArchiveApi = {
    id: number;
    file_name: string;
    file_size_bytes: number | null;
    imported_at: string | null;
    created_at: string;
    row_count: number | null;
    validation_status: 'accepted' | 'rejected';
    uploader?: {
        name: string;
    } | null;
    department_consistency?: number;
    missing_field_completion?: number;
    queued?: boolean;
};

function formatDateTime(value: string | null): string {
    if (!value) {
        return 'N/A';
    }

    return value.replace('T', ' ').slice(0, 16);
}

function formatFileSize(bytes: number | null): string {
    if (!bytes || bytes <= 0) {
        return '0 KB';
    }

    if (bytes >= 1024 * 1024) {
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    }

    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export default function Migrate() {
    const [archive, setArchive] = useState<ArchiveItem[]>([]);
    const [modalOpen, setModalOpen] = useState(false);
    const [expectedHeaders, setExpectedHeaders] = useState<string[]>(expectedCsvColumns);
    const [headerInput, setHeaderInput] = useState(expectedCsvColumns.join(','));
    const [mockRows, setMockRows] = useState('120');
    const [fileNameInput, setFileNameInput] = useState('pccnet-import-draft.csv');
    const [csvFile, setCsvFile] = useState<File | null>(null);

    const [simulateInvalidHeader, setSimulateInvalidHeader] = useState(false);
    const [simulateEmptyArchive, setSimulateEmptyArchive] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [importing, setImporting] = useState(false);
    const [queueMessage, setQueueMessage] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        setIsLoading(true);
        setLoadError(null);

        fetchDashPage<CsvArchiveApi>('/dash/data/archives', { per_page: 200 })
            .then((payload) => {
                if (cancelled) {
                    return;
                }

                const mapped = payload.data.map((row) => ({
                    id: row.id,
                    fileName: row.file_name,
                    fileSize: formatFileSize(row.file_size_bytes),
                    uploadedAt: formatDateTime(row.imported_at ?? row.created_at),
                    uploadedBy: row.uploader?.name ?? 'System',
                    rows: row.row_count ?? 0,
                    status: row.validation_status,
                }));

                setArchive(mapped);
                setIsLoading(false);
            })
            .catch(() => {
                if (cancelled) {
                    return;
                }

                setArchive([]);
                setLoadError('Failed to load CSV archives from the database.');
                setIsLoading(false);
            });

        fetch('/dash/data/csv-schema', {
            headers: { Accept: 'application/json' },
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Failed to fetch csv schema');
                }

                return response.json() as Promise<{ expected_columns?: string[] }>;
            })
            .then((payload) => {
                if (cancelled || !Array.isArray(payload.expected_columns) || payload.expected_columns.length === 0) {
                    return;
                }

                setExpectedHeaders(payload.expected_columns);
                setHeaderInput(payload.expected_columns.join(','));
            })
            .catch(() => {
                // Keep local fallback schema from mock data.
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const visibleArchive = simulateEmptyArchive ? [] : archive;

    const parsedHeader = useMemo(() => {
        const source = simulateInvalidHeader
            ? 'Display Name,UPN,Given Name,Last Name,Department,Licenses'
            : headerInput;

        return source
            .split(',')
            .map((part) => part.trim())
            .filter(Boolean);
    }, [headerInput, simulateInvalidHeader]);

    const isHeaderValid = useMemo(() => {
        if (parsedHeader.length !== expectedHeaders.length) {
            return false;
        }

        return expectedHeaders.every((column, index) => {
            return parsedHeader[index]?.toLowerCase() === column.toLowerCase();
        });
    }, [expectedHeaders, parsedHeader]);

    const rowCount = Number.isFinite(Number(mockRows)) ? Math.max(0, Number(mockRows)) : 0;
    const deptConsistency = Math.min(100, Math.max(0, 68 + Math.round(rowCount / 30)));
    const missingCompletion = Math.min(100, Math.max(0, 52 + Math.round(rowCount / 40)));

    const runImport = () => {
        if (importing) {
            return;
        }

        setImporting(true);
        setQueueMessage(null);

        if (!csvFile) {
            setLoadError('Please choose a .csv file before importing.');
            setImporting(false);
            return;
        }

        const formData = new FormData();
        formData.append('csv_file', csvFile);

        mutateDashData<CsvArchiveApi, FormData>('/dash/data/archives/import', 'POST', formData)
            .then((row) => {
                const next: ArchiveItem = {
                    id: row.id,
                    fileName: row.file_name,
                    fileSize: formatFileSize(row.file_size_bytes),
                    uploadedAt: formatDateTime(row.imported_at ?? row.created_at),
                    uploadedBy: row.uploader?.name ?? 'System',
                    rows: row.row_count ?? 0,
                    status: row.validation_status,
                };

                setArchive((prev) => [next, ...prev]);
                setQueueMessage(
                    row.queued
                        ? 'CSV accepted and queued for Python processing.'
                        : 'CSV archived as rejected due to header mismatch.',
                );
                setModalOpen(false);
                setCsvFile(null);
            })
            .catch(() => {
                setLoadError('Failed to import CSV archive. Please check input and try again.');
            })
            .finally(() => {
                setImporting(false);
            });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Migrate" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                {loadError && (
                    <section className="rounded-xl border border-[#BF1D1D]/55 bg-[#692121]/35 px-4 py-3 text-sm text-[#FFF4D7]">
                        {loadError}
                    </section>
                )}
                {queueMessage && (
                    <section className="rounded-xl border border-[#5BA35B]/55 bg-[#17311E]/45 px-4 py-3 text-sm text-[#B8E4BD]">
                        {queueMessage}
                    </section>
                )}
                <section className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">Data Migrate</p>
                    <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Import, export, and archive account CSV flows in one place.
                    </h1>
                    <div className="mt-4 flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => setModalOpen(true)}
                            className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110"
                        >
                            <Upload className="h-4 w-4" />
                            Open Import Modal
                        </button>
                        <button
                            type="button"
                            className="inline-flex items-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-4 py-2 text-sm text-[#FFF4D7] transition hover:border-[#E4BEB9]/55"
                        >
                            <Download className="h-4 w-4" />
                            Export Current Dataset
                        </button>
                    </div>
                </section>

                <section className="grid gap-4 lg:grid-cols-[1fr_0.95fr]">
                    <article className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">CSV Validation Snapshot</h2>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-lg border border-[#E4BEB9]/25 bg-[#1F1F22]/35 p-3">
                                <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Department name consistency</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{deptConsistency}%</p>
                            </div>
                            <div className="rounded-lg border border-[#E4BEB9]/25 bg-[#1F1F22]/35 p-3">
                                <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Missing field completion</p>
                                <p className="mt-1 text-2xl font-semibold text-[#FFF4D7]">{missingCompletion}%</p>
                            </div>
                        </div>

                        <div className="mt-4 rounded-xl border border-[#E4BEB9]/20 bg-[#1F1F22]/30 p-4">
                            <p className="text-xs uppercase tracking-[0.09em] text-[#E4BEB9]">Expected CSV columns</p>
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#FFF4D7]">
                                {expectedHeaders.map((column) => (
                                    <li key={column}>{column}</li>
                                ))}
                            </ul>
                        </div>
                    </article>

                    <article className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                        <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-[#FFF4D7]">
                            <Archive className="h-4 w-4 text-[#F5BB78]" />
                            Archived CSVs
                        </h2>
                        <div className="mt-4 max-h-105 space-y-2 overflow-y-auto pr-1">
                            {isLoading ? (
                                <div className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-3">
                                    <DashLoadingPanel
                                        title="Loading archive history"
                                        description="Hydrating CSV archive records and validation states from the production database."
                                    />
                                </div>
                            ) : visibleArchive.length > 0 ? (
                                visibleArchive.map((item) => (
                                    <div key={item.id} className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-sm font-medium text-[#FFF4D7]">{item.fileName}</p>
                                                <p className="mt-1 text-xs text-[#E4BEB9]">
                                                    {item.uploadedAt} by {item.uploadedBy}
                                                </p>
                                                <p className="mt-1 text-xs text-[#E4BEB9]">
                                                    {item.fileSize} • {item.rows} rows
                                                </p>
                                            </div>
                                            <span
                                                className={`rounded border px-2 py-1 text-[10px] uppercase tracking-[0.08em] ${
                                                    item.status === 'accepted'
                                                        ? 'border-[#5BA35B]/65 text-[#B8E4BD]'
                                                        : 'border-[#BF1D1D]/55 text-[#FFF4D7]'
                                                }`}
                                            >
                                                {item.status}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-4 text-sm text-[#E4BEB9]">
                                    Archive is empty. Import files to build migration history.
                                </div>
                            )}
                        </div>
                    </article>
                </section>
            </div>

            <Dialog open={modalOpen} onOpenChange={setModalOpen}>
                <DialogContent className="border-[#E4BEB9]/25 bg-[#131314] text-[#FFF4D7]">
                    <DialogHeader>
                        <DialogTitle>Import CSV</DialogTitle>
                        <DialogDescription className="text-[#E4BEB9]">
                            The header must follow PCCNET snippet schema before ingestion is accepted.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3">
                        <label className="block">
                            <span className="mb-1 block text-xs uppercase tracking-[0.08em] text-[#E4BEB9]">File name</span>
                            <input
                                value={fileNameInput}
                                onChange={(event) => setFileNameInput(event.target.value)}
                                className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-1 block text-xs uppercase tracking-[0.08em] text-[#E4BEB9]">CSV file</span>
                            <input
                                type="file"
                                accept=".csv,text/csv"
                                onChange={async (event) => {
                                    const selected = event.target.files?.[0] ?? null;
                                    setCsvFile(selected);
                                    if (selected) {
                                        setFileNameInput(selected.name);

                                        try {
                                            const text = await selected.text();
                                            const lines = text
                                                .split(/\r?\n/)
                                                .map((line) => line.trim())
                                                .filter((line) => line.length > 0);

                                            if (lines.length > 0) {
                                                const headers = lines[0]
                                                    .split(',')
                                                    .map((value) => value.trim())
                                                    .filter(Boolean);

                                                setHeaderInput(headers.join(','));
                                                setMockRows(String(Math.max(0, lines.length - 1)));
                                            }
                                        } catch {
                                            setLoadError('Unable to inspect CSV in browser. Import can still continue with backend checks.');
                                        }
                                    }
                                }}
                                className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-1 block text-xs uppercase tracking-[0.08em] text-[#E4BEB9]">Header row</span>
                            <textarea
                                rows={3}
                                value={headerInput}
                                onChange={(event) => setHeaderInput(event.target.value)}
                                className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none"
                            />
                        </label>

                        <label className="block">
                            <span className="mb-1 block text-xs uppercase tracking-[0.08em] text-[#E4BEB9]">Row count</span>
                            <input
                                value={mockRows}
                                onChange={(event) => setMockRows(event.target.value)}
                                className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none"
                            />
                        </label>

                        <p
                            className={`inline-flex items-center gap-1 text-xs ${
                                isHeaderValid ? 'text-[#B8E4BD]' : 'text-[#F5BB78]'
                            }`}
                        >
                            {isHeaderValid ? (
                                <FileUp className="h-3.5 w-3.5" />
                            ) : (
                                <FileWarning className="h-3.5 w-3.5" />
                            )}
                            {isHeaderValid
                                ? 'Header validated. Import can be accepted.'
                                : 'Header mismatch. Import will be archived as rejected.'}
                        </p>
                    </div>

                    <DialogFooter>
                        <button
                            type="button"
                            onClick={() => setModalOpen(false)}
                            className="rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#E4BEB9]"
                        >
                            Close
                        </button>
                        <button
                            type="button"
                            onClick={runImport}
                            disabled={importing}
                            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {importing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                            {importing ? 'Importing' : 'Confirm Import'}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <DevToolOverlay title="Migrate Scenario Controls">
                <label className="flex items-center justify-between gap-3">
                    <span>Simulate invalid CSV header</span>
                    <input
                        type="checkbox"
                        checked={simulateInvalidHeader}
                        onChange={(event) => setSimulateInvalidHeader(event.target.checked)}
                    />
                </label>
                <label className="flex items-center justify-between gap-3">
                    <span>Simulate empty archive list</span>
                    <input
                        type="checkbox"
                        checked={simulateEmptyArchive}
                        onChange={(event) => setSimulateEmptyArchive(event.target.checked)}
                    />
                </label>
            </DevToolOverlay>
        </AppLayout>
    );
}
