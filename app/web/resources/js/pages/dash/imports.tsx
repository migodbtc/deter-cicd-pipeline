import { Head } from '@inertiajs/react';
import {
    CheckCircle2,
    DatabaseZap,
    FileUp,
    PlayCircle,
    ShieldCheck,
    TableProperties,
    Upload,
    XCircle,
} from 'lucide-react';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Imports',
        href: '/dash/imports',
    },
];

export default function Imports() {
    const uploadHistory = [
        {
            id: 'UPL-4012',
            file: 'main-users-mar20.csv',
            type: 'Main User CSV',
            rows: 1624,
            uploadedAt: '2026-03-20 08:49',
            status: 'validated',
        },
        {
            id: 'UPL-4013',
            file: 'entra-risky-signins-mar20.csv',
            type: 'Risky Sign-ins CSV',
            rows: 194,
            uploadedAt: '2026-03-20 08:53',
            status: 'processed',
        },
        {
            id: 'UPL-4011',
            file: 'users-mar19-draft.csv',
            type: 'Main User CSV',
            rows: 1588,
            uploadedAt: '2026-03-19 17:13',
            status: 'failed-schema',
        },
    ];

    const schemaChecks = [
        {
            name: 'Required columns',
            detail: 'displayName, userPrincipalName, department, title, licenses',
            state: 'pass',
        },
        {
            name: 'Column format',
            detail: 'UPN/email naming convention and date parse checks',
            state: 'pass',
        },
        {
            name: 'Duplicate row signatures',
            detail: 'Detect repeated UPN + displayName combinations',
            state: 'warn',
        },
        {
            name: 'Risky-signin schema',
            detail: 'Timestamp, location, risk event, user identifier',
            state: 'pass',
        },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Imports" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                <section className="animate-[fadeIn_0.7s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">
                        Data Imports
                    </p>
                    <h1 className="mt-3 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Ingest source CSV files, validate schema, and trigger normalization pipeline.
                    </h1>
                </section>

                <section className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
                    <article className="animate-[slideUp_0.55s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg sm:p-6">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">Upload channels</h2>

                        <div className="mt-4 grid gap-3 sm:grid-cols-2">
                            <div className="rounded-xl border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-4">
                                <div className="inline-flex items-center gap-2 text-sm font-medium text-[#FFF4D7]">
                                    <Upload className="h-4 w-4 text-[#F5BB78]" aria-hidden="true" />
                                    Main User CSV
                                </div>
                                <p className="mt-2 text-xs text-[#E4BEB9]">
                                    Validates required schema before accepting import.
                                </p>
                                <button
                                    type="button"
                                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110 sm:text-sm"
                                >
                                    <FileUp className="h-4 w-4" aria-hidden="true" />
                                    Upload Main CSV
                                </button>
                            </div>

                            <div className="rounded-xl border border-[#E4BEB9]/20 bg-[#1F1F22]/35 p-4">
                                <div className="inline-flex items-center gap-2 text-sm font-medium text-[#FFF4D7]">
                                    <ShieldCheck className="h-4 w-4 text-[#F5BB78]" aria-hidden="true" />
                                    Entra Risky Sign-ins
                                </div>
                                <p className="mt-2 text-xs text-[#E4BEB9]">
                                    Stored as persistent risk feed for account cross-reference.
                                </p>
                                <button
                                    type="button"
                                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-xs text-[#E4BEB9] transition hover:border-[#E4BEB9]/60 sm:text-sm"
                                >
                                    <FileUp className="h-4 w-4" aria-hidden="true" />
                                    Upload Risk CSV
                                </button>
                            </div>
                        </div>

                        <div className="mt-5 rounded-xl border border-[#E4BEB9]/20 bg-[#1F1F22]/30 p-4">
                            <p className="text-[11px] uppercase tracking-widest text-[#E4BEB9]">Schema validation feedback</p>
                            <div className="mt-3 space-y-2 text-sm">
                                {schemaChecks.map((check) => (
                                    <div
                                        key={check.name}
                                        className="flex items-start justify-between gap-3 rounded-lg bg-[#131314]/60 px-3 py-2"
                                    >
                                        <div>
                                            <p className="font-medium text-[#FFF4D7]">{check.name}</p>
                                            <p className="text-xs text-[#E4BEB9]">{check.detail}</p>
                                        </div>
                                        <span className="inline-flex items-center gap-1 rounded border border-[#E4BEB9]/30 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                            {check.state === 'pass' ? (
                                                <CheckCircle2 className="h-3 w-3 text-[#F5BB78]" aria-hidden="true" />
                                            ) : (
                                                <XCircle className="h-3 w-3 text-[#F5BB78]" aria-hidden="true" />
                                            )}
                                            {check.state}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </article>

                    <article className="animate-[slideIn_0.65s_ease-out] rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/24 p-5 backdrop-blur-lg sm:p-6">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">Upload history</h2>

                        <div className="mt-4 overflow-x-auto rounded-xl border border-[#E4BEB9]/20">
                            <table className="min-w-full text-left text-sm">
                                <thead className="bg-[#1F1F22]/65 text-[11px] uppercase tracking-widest text-[#E4BEB9]">
                                    <tr>
                                        <th className="px-4 py-3">File</th>
                                        <th className="px-4 py-3">Rows</th>
                                        <th className="px-4 py-3">Status</th>
                                        <th className="px-4 py-3">Uploaded</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {uploadHistory.map((item) => (
                                        <tr key={item.id} className="border-t border-[#E4BEB9]/15 text-[#FFF4D7]">
                                            <td className="px-4 py-3">
                                                <p>{item.file}</p>
                                                <p className="text-xs text-[#E4BEB9]">{item.type}</p>
                                            </td>
                                            <td className="px-4 py-3 text-[#F5BB78]">{item.rows.toLocaleString()}</td>
                                            <td className="px-4 py-3">
                                                <span className="inline-flex rounded border border-[#E4BEB9]/35 px-2 py-1 text-[10px] uppercase tracking-[0.08em] text-[#FFF4D7]">
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-[#E4BEB9]">{item.uploadedAt}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-5 grid gap-2 sm:grid-cols-2">
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110"
                            >
                                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                                Run Clean + Normalize
                            </button>
                            <button
                                type="button"
                                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#E4BEB9] transition hover:border-[#E4BEB9]/60"
                            >
                                <TableProperties className="h-4 w-4" aria-hidden="true" />
                                View Schema Rules
                            </button>
                        </div>

                        <div className="mt-5 rounded-xl border border-[#E4BEB9]/20 bg-[#1F1F22]/30 p-4 text-sm text-[#E4BEB9]">
                            <p className="inline-flex items-center gap-2 text-[#FFF4D7]">
                                <DatabaseZap className="h-4 w-4 text-[#F5BB78]" aria-hidden="true" />
                                Post-upload pipeline steps
                            </p>
                            <ul className="mt-2 list-disc space-y-1 pl-5 text-xs sm:text-sm">
                                <li>Normalize department aliases (JHS to Junior High School).</li>
                                <li>Split concatenated license strings into readable tags.</li>
                                <li>Flag malformed UPN values and missing required fields.</li>
                                <li>Mark blank display names for manual remediation queue.</li>
                            </ul>
                        </div>
                    </article>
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
