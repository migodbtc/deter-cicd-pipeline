import { Head } from '@inertiajs/react';
import { Archive, Download, FileUp, FileWarning, Upload } from 'lucide-react';
import { useMemo, useState } from 'react';
import DevToolOverlay from '@/components/dev-tool-overlay';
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
    id: string;
    fileName: string;
    fileSize: string;
    uploadedAt: string;
    uploadedBy: string;
    rows: number;
    status: 'accepted' | 'rejected';
};

const initialArchive: ArchiveItem[] = [
    {
        id: 'ARC-1001',
        fileName: 'pccnet-users-2026-03-20.csv',
        fileSize: '2.7 MB',
        uploadedAt: '2026-03-20 08:41',
        uploadedBy: 'Miguel',
        rows: 1624,
        status: 'accepted',
    },
    {
        id: 'ARC-1002',
        fileName: 'entra-risky-signins-2026-03-20.csv',
        fileSize: '612 KB',
        uploadedAt: '2026-03-20 08:55',
        uploadedBy: 'Miguel',
        rows: 194,
        status: 'accepted',
    },
    {
        id: 'ARC-1003',
        fileName: 'broken-column-sample.csv',
        fileSize: '88 KB',
        uploadedAt: '2026-03-19 16:20',
        uploadedBy: 'Analyst',
        rows: 75,
        status: 'rejected',
    },
];

export default function Migrate() {
    const [archive, setArchive] = useState(initialArchive);
    const [modalOpen, setModalOpen] = useState(false);
    const [headerInput, setHeaderInput] = useState(expectedCsvColumns.join(','));
    const [mockRows, setMockRows] = useState('120');
    const [fileNameInput, setFileNameInput] = useState('pccnet-import-draft.csv');

    const [simulateInvalidHeader, setSimulateInvalidHeader] = useState(false);
    const [simulateEmptyArchive, setSimulateEmptyArchive] = useState(false);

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
        if (parsedHeader.length !== expectedCsvColumns.length) {
            return false;
        }

        return expectedCsvColumns.every((column, index) => {
            return parsedHeader[index]?.toLowerCase() === column.toLowerCase();
        });
    }, [parsedHeader]);

    const rowCount = Number.isFinite(Number(mockRows)) ? Math.max(0, Number(mockRows)) : 0;
    const deptConsistency = Math.min(100, Math.max(0, 68 + Math.round(rowCount / 30)));
    const missingCompletion = Math.min(100, Math.max(0, 52 + Math.round(rowCount / 40)));

    const runImport = () => {
        const next: ArchiveItem = {
            id: `ARC-${1000 + archive.length + 1}`,
            fileName: fileNameInput,
            fileSize: `${Math.max(1, Math.round(rowCount / 40))} KB`,
            uploadedAt: '2026-03-21 10:15',
            uploadedBy: 'Current User',
            rows: rowCount,
            status: isHeaderValid ? 'accepted' : 'rejected',
        };

        setArchive((prev) => [next, ...prev]);
        setModalOpen(false);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Migrate" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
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
                                {expectedCsvColumns.map((column) => (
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
                            {visibleArchive.length > 0 ? (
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
                            className="rounded-lg px-3 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)]"
                        >
                            Confirm Import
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
