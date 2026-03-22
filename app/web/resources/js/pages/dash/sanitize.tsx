import { Head, Link } from '@inertiajs/react';
import {
    CheckCircle2,
    LoaderCircle,
    ShieldAlert,
    Sparkles,
    Undo2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import DashLoadingPanel from '@/components/dash-loading-panel';
import DevToolOverlay from '@/components/dev-tool-overlay';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { fetchDashPage, mutateDashData } from '@/features/dash/api';
import {
    buildCleaningRules,
    collectCleaningTelemetry
    
    
} from '@/features/dash/sanitize-rules';
import type {CleaningRule, CleaningTelemetryRow} from '@/features/dash/sanitize-rules';
import AppLayout from '@/layouts/app-layout';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Sanitize',
        href: '/dash/sanitize',
    },
];

function normalizeRuleId(value: string): string {
    const raw = value.trim();

    const aliases: Record<string, string> = {
        name_casing: 'nameCasing',
        department_normalization: 'departmentNormalization',
        license_split_sort: 'licenseSplitSort',
        null_title_department: 'nullTitleDepartment',
        display_name_garbage_drop: 'displayNameGarbageDrop',
        upn_prefix_extract: 'upnPrefixExtract',
    };

    if (aliases[raw]) {
        return aliases[raw];
    }

    return raw
        .toLowerCase()
        .replace(/[-\s]+/g, '_')
        .replace(/_([a-z])/g, (_, chr: string) => chr.toUpperCase());
}

type SanitizeRunApi = {
    id: number;
    operation_type: 'cleaning' | 'reset';
    status: 'queued' | 'running' | 'completed' | 'cancelled' | 'failed';
    selected_rules?: string[] | null;
    created_at: string;
};

type ArchiveApi = {
    id: number;
};

type AccountTelemetryApi = {
    display_name: string | null;
    first_name: string | null;
    last_name: string | null;
    title: string | null;
    department: string | null;
    licenses: string | null;
};

export default function Sanitize() {
    const [simulateNoData, setSimulateNoData] = useState(false);
    const [simulateAlreadyClean, setSimulateAlreadyClean] = useState(false);
    const [hasDbData, setHasDbData] = useState(false);
    const [dbRunCount, setDbRunCount] = useState(0);
    const [lastRunStatus, setLastRunStatus] = useState<string>('none');
    const [loadingDb, setLoadingDb] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [telemetryRows, setTelemetryRows] = useState<CleaningTelemetryRow[]>([]);

    const [selectedRules, setSelectedRules] = useState<Record<string, boolean>>({
        nameCasing: false,
        departmentNormalization: false,
        licenseSplitSort: false,
        nullTitleDepartment: false,
        displayNameGarbageDrop: false,
        upnPrefixExtract: false,
    });

    const [showConfirm, setShowConfirm] = useState(false);
    const [cleaningRunning, setCleaningRunning] = useState(false);
    const [cleaningProgress, setCleaningProgress] = useState(0);
    const [cleaningSeconds, setCleaningSeconds] = useState(0);
    const [cleaningLockoutRemaining, setCleaningLockoutRemaining] = useState(0);
    const [cleaningFinished, setCleaningFinished] = useState(false);
    const [cleaningRunId, setCleaningRunId] = useState<number | null>(null);

    const [resetUpn, setResetUpn] = useState('');
    const [resetWithNotify, setResetWithNotify] = useState(true);
    const [resetForceSignout, setResetForceSignout] = useState(false);
    const [resetRunning, setResetRunning] = useState(false);
    const [resetProgress, setResetProgress] = useState(0);
    const [resetSeconds, setResetSeconds] = useState(0);

    useEffect(() => {
        let cancelled = false;

        setLoadingDb(true);
        setLoadError(null);

        Promise.all([
            fetchDashPage<ArchiveApi>('/dash/data/archives', { per_page: 1 }),
            fetchDashPage<SanitizeRunApi>('/dash/data/sanitize-runs', { per_page: 200 }),
            fetchDashPage<AccountTelemetryApi>('/dash/data/accounts', { per_page: 1000 }),
        ])
            .then(([archives, runs, accounts]) => {
                if (cancelled) {
                    return;
                }

                setHasDbData(archives.total > 0);
                setDbRunCount(runs.total);
                setLastRunStatus(runs.data[0]?.status ?? 'none');

                const latestCompletedCleaning = runs.data.find(
                    (run) => run.operation_type === 'cleaning' && run.status === 'completed',
                );

                if (latestCompletedCleaning?.selected_rules && latestCompletedCleaning.selected_rules.length > 0) {
                    const completedSet = new Set(
                        latestCompletedCleaning.selected_rules.map((value) => normalizeRuleId(value)),
                    );

                    setSelectedRules((prev) => {
                        const next = { ...prev };

                        for (const key of Object.keys(next)) {
                            next[key] = completedSet.has(key);
                        }

                        return next;
                    });
                    setCleaningFinished(true);
                }

                setTelemetryRows(
                    accounts.data.map((row) => ({
                        displayName: row.display_name ?? '',
                        firstName: row.first_name ?? '',
                        lastName: row.last_name ?? '',
                        title: row.title ?? '',
                        department: row.department ?? '',
                        licenses: row.licenses ?? '',
                    })),
                );
                setLoadingDb(false);
            })
            .catch(() => {
                if (cancelled) {
                    return;
                }

                setHasDbData(false);
                setDbRunCount(0);
                setLastRunStatus('unknown');
                setTelemetryRows([]);
                setLoadError('Failed to load sanitize operation data from the database.');
                setLoadingDb(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const hasData = !simulateNoData && hasDbData;
    const cleaningTelemetry = useMemo(() => collectCleaningTelemetry(telemetryRows), [telemetryRows]);

    const cleaningRules: CleaningRule[] = useMemo(
        () => buildCleaningRules(simulateAlreadyClean, cleaningTelemetry),
        [cleaningTelemetry, simulateAlreadyClean],
    );

    useEffect(() => {
        if (cleaningLockoutRemaining <= 0) {
            return;
        }

        const timer = setInterval(() => {
            setCleaningLockoutRemaining((prev) => {
                if (prev <= 1) {
                    setCleaningRunning(true);
                    setCleaningProgress(0);
                    setCleaningSeconds(0);

                    return 0;
                }

                return prev - 1;
            });
        }, 1000);

        return () => {
            clearInterval(timer);
        };
    }, [cleaningLockoutRemaining]);

    useEffect(() => {
        if (!cleaningRunning) {
            return;
        }

        const progressTimer = setInterval(() => {
            setCleaningProgress((prev) => {
                const next = Math.min(100, prev + 5);

                if (next === 100) {
                    setCleaningRunning(false);
                    setCleaningFinished(true);

                    if (cleaningRunId) {
                        void mutateDashData(`/dash/data/sanitize-runs/${cleaningRunId}/cleaning/complete`, 'PATCH');
                    }
                }

                return next;
            });
        }, 450);

        const secondsTimer = setInterval(() => {
            setCleaningSeconds((prev) => prev + 1);
        }, 1000);

        return () => {
            clearInterval(progressTimer);
            clearInterval(secondsTimer);
        };
    }, [cleaningRunId, cleaningRunning]);

    useEffect(() => {
        if (!resetRunning) {
            return;
        }

        const progressTimer = setInterval(() => {
            setResetProgress((prev) => {
                const next = Math.min(100, prev + 7);

                if (next === 100) {
                    setResetRunning(false);
                }

                return next;
            });
        }, 420);

        const secondsTimer = setInterval(() => {
            setResetSeconds((prev) => prev + 1);
        }, 1000);

        return () => {
            clearInterval(progressTimer);
            clearInterval(secondsTimer);
        };
    }, [resetRunning]);

    const startCleaning = () => {
        setShowConfirm(false);

        const selected = Object.entries(selectedRules)
            .filter(([, enabled]) => enabled)
            .map(([id]) => id);

        mutateDashData<{ id: number }, { selected_rules: string[] }>(
            '/dash/data/sanitize-runs/cleaning/start',
            'POST',
            { selected_rules: selected },
        )
            .then((payload) => {
                setCleaningRunId(payload.id);
                setCleaningRunning(false);
                setCleaningProgress(0);
                setCleaningSeconds(0);
                setCleaningFinished(false);
                setCleaningLockoutRemaining(5);
            })
            .catch(() => {
                setLoadError('Failed to start cleaning run from sanitize workspace.');
            });
    };

    const cancelCleaning = () => {
        if (cleaningLockoutRemaining > 0) {
            if (cleaningRunId) {
                void mutateDashData(`/dash/data/sanitize-runs/${cleaningRunId}/cleaning/cancel`, 'PATCH');
            }

            setCleaningLockoutRemaining(0);
            setCleaningRunning(false);
            setCleaningProgress(0);
            setCleaningSeconds(0);
            setCleaningRunId(null);

            return;
        }

        if (cleaningSeconds > 5) {
            return;
        }

        setCleaningRunning(false);
        setCleaningProgress(0);
        setCleaningSeconds(0);
    };

    const startReset = () => {
        setResetRunning(true);
        setResetProgress(0);
        setResetSeconds(0);
    };

    const cancelReset = () => {
        if (resetSeconds > 5) {
            return;
        }

        setResetRunning(false);
        setResetProgress(0);
        setResetSeconds(0);
    };

    if (loadingDb && !simulateNoData) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Sanitize" />
                <div className="flex h-full min-h-[70vh] flex-1 items-center justify-center p-6">
                    <DashLoadingPanel
                        title="Loading sanitize workspace"
                        description="Checking archive availability and operation history so cleaning and reset flows use live state."
                    />
                </div>
            </AppLayout>
        );
    }

    if (!hasData) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Sanitize" />
                <div className="flex h-full flex-1 items-center justify-center p-6">
                    <section className="w-full max-w-2xl rounded-2xl border border-[#F5BB78]/35 bg-[#353436]/30 p-8 text-center backdrop-blur-xl">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">No data source available</p>
                        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-[#FFF4D7]">
                            Sanitize needs imported account records.
                        </h1>
                        <p className="mt-3 text-sm text-[#E4BEB9]">
                            Use migrate first, then come back here to apply cleaning and reset operations.
                        </p>
                        <Link
                            href="/dash/migrate"
                            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110"
                        >
                            Go to Migrate
                        </Link>
                    </section>
                </div>

                <DevToolOverlay title="Sanitize Scenario Controls">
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
            <Head title="Sanitize" />
            <div className="flex h-full flex-1 flex-col gap-5 overflow-x-auto p-4 sm:p-6">
                {loadError && (
                    <section className="rounded-xl border border-[#BF1D1D]/55 bg-[#692121]/35 px-4 py-3 text-sm text-[#FFF4D7]">
                        {loadError}
                    </section>
                )}
                {cleaningFinished && (
                    <section className="rounded-xl border border-[#5BA35B]/65 bg-[#17311E]/40 px-4 py-3 text-sm text-[#FFF4D7]">
                        <p className="inline-flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-[#5BA35B]" />
                            Cleaning cycle finished. Selected rules are now marked as completed.
                        </p>
                    </section>
                )}
                <section className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">Sanitize Operations</p>
                    <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Cleaning rules and reset flows are now split into dedicated cards.
                    </h1>
                    <p className="mt-2 text-sm text-[#E4BEB9]">
                        {dbRunCount} recorded sanitize runs. Latest status: {lastRunStatus}.
                    </p>
                </section>

                <section className="grid gap-4 lg:grid-cols-2">
                    <article className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                        <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-[#FFF4D7]">
                            <Sparkles className="h-4 w-4 text-[#F5BB78]" />
                            Cleaning
                        </h2>
                        <p className="mt-1 text-xs text-[#E4BEB9]">
                            Clean {telemetryRows.length} records with selected parameters:
                            {' '}
                            {Object.entries(selectedRules)
                                .filter(([, enabled]) => enabled)
                                .map(([id]) => cleaningRules.find((rule) => rule.id === id)?.label)
                                .filter(Boolean)
                                .join(', ') || 'No rule selected'}
                        </p>

                        {!cleaningRunning && cleaningLockoutRemaining === 0 ? (
                            <div className="mt-4 grid gap-3">
                                {cleaningRules.map((rule) => {
                                    const checked = selectedRules[rule.id] ?? false;
                                    const completed = (simulateAlreadyClean || cleaningFinished) && checked;
                                    const disabled = completed;
                                    const RuleIcon = rule.icon;

                                    return (
                                        <label
                                            key={rule.id}
                                            className={`block rounded-xl p-4 ${
                                                completed
                                                    ? 'border border-[#5BA35B]/65 bg-[#17311E]/40'
                                                    : 'border border-[#E4BEB9]/25 bg-[#1F1F22]/35'
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#FFF4D7]">
                                                        <RuleIcon className="h-4 w-4 text-[#F5BB78]" />
                                                        {rule.label}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[#E4BEB9]">{rule.description}</p>
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    checked={disabled ? true : checked}
                                                    disabled={disabled}
                                                    onChange={(event) =>
                                                        setSelectedRules((prev) => ({
                                                            ...prev,
                                                            [rule.id]: event.target.checked,
                                                        }))
                                                    }
                                                />
                                            </div>
                                        </label>
                                    );
                                })}

                                <button
                                    type="button"
                                    onClick={() => setShowConfirm(true)}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110"
                                >
                                    <Sparkles className="h-4 w-4" />
                                    Start Cleaning
                                </button>
                            </div>
                        ) : cleaningLockoutRemaining > 0 ? (
                            <div className="mt-4 rounded-xl border border-[#F5BB78]/35 bg-[#1F1F22]/40 p-4">
                                <div className="flex flex-col gap-3">
                                    <p className="flex items-center gap-2 text-sm text-[#FFF4D7]">
                                        <LoaderCircle className="h-4 w-4 animate-spin text-[#F5BB78]" />
                                        Lockout active. Cleaning starts in {cleaningLockoutRemaining}s.
                                    </p>
                                    <div>
                                        <button
                                            type="button"
                                            onClick={cancelCleaning}
                                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#FFF4D7]"
                                        >
                                            <Undo2 className="h-4 w-4" />
                                            Cancel Before Start
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="mt-4 rounded-xl border border-[#F5BB78]/35 bg-[#1F1F22]/40 p-4">
                                <p className="inline-flex items-center gap-2 text-sm text-[#FFF4D7]">
                                    <LoaderCircle className="h-4 w-4 animate-spin text-[#F5BB78]" />
                                    Cleaning operation in progress
                                </p>
                                <div className="mt-3 h-3 overflow-hidden rounded bg-[#131314]">
                                    <div
                                        className="h-full bg-[#F5BB78] transition-all duration-300"
                                        style={{ width: `${cleaningProgress}%` }}
                                    />
                                </div>
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#E4BEB9]">
                                    <span>{cleaningProgress}% complete</span>
                                    <span>
                                        Cancel window: {cleaningSeconds <= 5 ? `${5 - cleaningSeconds}s left` : 'locked'}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={cancelCleaning}
                                    disabled={cleaningLockoutRemaining === 0}
                                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#FFF4D7] disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                    <Undo2 className="h-4 w-4" />
                                    {cleaningLockoutRemaining > 0 ? 'Cancel Before Lock' : 'Locked While Running'}
                                </button>
                            </div>
                        )}
                    </article>

                    <article className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                        <h2 className="inline-flex items-center gap-2 text-lg font-semibold text-[#FFF4D7]">
                            <ShieldAlert className="h-4 w-4 text-[#F5BB78]" />
                            Reset
                        </h2>

                        {!resetRunning ? (
                            <div className="mt-4 space-y-3">
                                <label className="block">
                                    <span className="mb-1 block text-xs uppercase tracking-[0.08em] text-[#E4BEB9]">Target UPN</span>
                                    <input
                                        value={resetUpn}
                                        onChange={(event) => setResetUpn(event.target.value)}
                                        placeholder="name@pccnet.edu.ph"
                                        className="w-full rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/45 px-3 py-2 text-sm text-[#FFF4D7] outline-none transition focus:border-[#F5BB78]/60"
                                    />
                                </label>

                                <label className="flex items-center justify-between rounded-lg border border-[#E4BEB9]/25 bg-[#1F1F22]/35 px-3 py-2 text-sm text-[#FFF4D7]">
                                    Notify account owner
                                    <input
                                        type="checkbox"
                                        checked={resetWithNotify}
                                        onChange={(event) => setResetWithNotify(event.target.checked)}
                                    />
                                </label>

                                <label className="flex items-center justify-between rounded-lg border border-[#E4BEB9]/25 bg-[#1F1F22]/35 px-3 py-2 text-sm text-[#FFF4D7]">
                                    Force signout from all sessions
                                    <input
                                        type="checkbox"
                                        checked={resetForceSignout}
                                        onChange={(event) => setResetForceSignout(event.target.checked)}
                                    />
                                </label>

                                <button
                                    type="button"
                                    disabled={!resetUpn.trim()}
                                    onClick={startReset}
                                    className="inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                    <ShieldAlert className="h-4 w-4" />
                                    Start Reset Flow
                                </button>
                            </div>
                        ) : (
                            <div className="mt-4 rounded-xl border border-[#F5BB78]/35 bg-[#1F1F22]/40 p-4">
                                <p className="inline-flex items-center gap-2 text-sm text-[#FFF4D7]">
                                    <LoaderCircle className="h-4 w-4 animate-spin text-[#F5BB78]" />
                                    Reset workflow in progress for {resetUpn}
                                </p>
                                <div className="mt-3 h-3 overflow-hidden rounded bg-[#131314]">
                                    <div
                                        className="h-full bg-[#F5BB78] transition-all duration-300"
                                        style={{ width: `${resetProgress}%` }}
                                    />
                                </div>
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#E4BEB9]">
                                    <span>{resetProgress}% complete</span>
                                    <span>
                                        Cancel window: {resetSeconds <= 5 ? `${5 - resetSeconds}s left` : 'locked'}
                                    </span>
                                </div>
                                <button
                                    type="button"
                                    onClick={cancelReset}
                                    disabled={resetSeconds > 5}
                                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#FFF4D7] disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                    <Undo2 className="h-4 w-4" />
                                    Cancel Reset
                                </button>
                            </div>
                        )}
                    </article>
                </section>
            </div>

            <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
                <DialogContent className="border-[#E4BEB9]/25 bg-[#131314] text-[#FFF4D7]">
                    <DialogHeader>
                        <DialogTitle>Start cleaning operation?</DialogTitle>
                        <DialogDescription className="text-[#E4BEB9]">
                            Selected rules will run as one batch operation. Cancellation is only available within 5 seconds.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <button
                            type="button"
                            onClick={() => setShowConfirm(false)}
                            className="cursor-pointer rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#E4BEB9]"
                        >
                            Close
                        </button>
                        <button
                            type="button"
                            onClick={startCleaning}
                            className="cursor-pointer rounded-lg px-3 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)]"
                        >
                            Confirm and Run
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <DevToolOverlay title="Sanitize Scenario Controls">
                <label className="flex items-center justify-between gap-3">
                    <span>Simulate no uploaded data</span>
                    <input
                        type="checkbox"
                        checked={simulateNoData}
                        onChange={(event) => setSimulateNoData(event.target.checked)}
                    />
                </label>
                <label className="flex items-center justify-between gap-3">
                    <span>Simulate all rules already complete</span>
                    <input
                        type="checkbox"
                        checked={simulateAlreadyClean}
                        onChange={(event) => setSimulateAlreadyClean(event.target.checked)}
                    />
                </label>
            </DevToolOverlay>
        </AppLayout>
    );
}
