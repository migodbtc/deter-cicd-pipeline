import { Head, Link } from '@inertiajs/react';
import {
    AtSign,
    Building2,
    CheckCircle2,
    Eraser,
    LoaderCircle,
    Scissors,
    ShieldAlert,
    Sparkles,
    Type,
    Undo2,
    UserCog,
    type LucideIcon,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
import { mockPccnetData } from '@/data/mock-pccnet';
import type { BreadcrumbItem } from '@/types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Sanitize',
        href: '/dash/sanitize',
    },
];

type CleaningRule = {
    id: string;
    label: string;
    description: string;
    icon: LucideIcon;
    completed: boolean;
};

function toTitleCase(value: string) {
    return value
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function isPunctuationOnly(value: string) {
    return /^[^A-Za-z0-9]+$/.test(value);
}

function countMissingRows() {
    let missingTitle = 0;
    let missingDepartment = 0;
    let mixedCaseRows = 0;
    let departmentNormalizationRows = 0;
    let licenseNormalizationRows = 0;
    let garbageDisplayNameRows = 0;

    const departmentCanonicalMap: Record<string, string> = {
        'jhs': 'Junior High School',
        'junior high school': 'Junior High School',
        'college': 'College',
        'college department': 'College',
        'senior high school': 'Senior High School',
        'senior high school department': 'Senior High School',
        'grade school': 'Grade School',
        'grade school department': 'Grade School',
    };

    mockPccnetData.forEach((row) => {
        const first = row.firstName.trim();
        const last = row.lastName.trim();
        const display = row.displayName.trim();
        const dept = row.department.trim();
        const title = row.title.trim();

        if (!title) {
            missingTitle += 1;
        }

        if (!dept) {
            missingDepartment += 1;
        }

        const needsCaseNormalize = [first, last, display]
            .filter(Boolean)
            .some((value) => value !== toTitleCase(value));

        if (needsCaseNormalize) {
            mixedCaseRows += 1;
        }

        const departmentKey = dept.toLowerCase();
        if (departmentKey && departmentCanonicalMap[departmentKey] && dept !== departmentCanonicalMap[departmentKey]) {
            departmentNormalizationRows += 1;
        }

        const rawTokens = row.licenses
            .split('+')
            .map((token) => token.trim())
            .filter(Boolean);
        const sortedTokens = [...rawTokens].sort((a, b) => a.localeCompare(b));

        if (rawTokens.length > 1 && rawTokens.join('|') !== sortedTokens.join('|')) {
            licenseNormalizationRows += 1;
        }

        if (!display || isPunctuationOnly(display)) {
            garbageDisplayNameRows += 1;
        }
    });

    return {
        missingTitle,
        missingDepartment,
        mixedCaseRows,
        departmentNormalizationRows,
        licenseNormalizationRows,
        garbageDisplayNameRows,
    };
}

export default function Sanitize() {
    const [simulateNoData, setSimulateNoData] = useState(false);
    const [simulateAlreadyClean, setSimulateAlreadyClean] = useState(false);

    const [selectedRules, setSelectedRules] = useState<Record<string, boolean>>({
        nameCasing: true,
        departmentNormalization: true,
        licenseSplitSort: true,
        nullTitleDepartment: true,
        displayNameGarbageDrop: true,
        upnPrefixExtract: false,
    });

    const [showConfirm, setShowConfirm] = useState(false);
    const [cleaningRunning, setCleaningRunning] = useState(false);
    const [cleaningProgress, setCleaningProgress] = useState(0);
    const [cleaningSeconds, setCleaningSeconds] = useState(0);
    const [cleaningFinished, setCleaningFinished] = useState(false);

    const [resetUpn, setResetUpn] = useState('');
    const [resetWithNotify, setResetWithNotify] = useState(true);
    const [resetForceSignout, setResetForceSignout] = useState(false);
    const [resetRunning, setResetRunning] = useState(false);
    const [resetProgress, setResetProgress] = useState(0);
    const [resetSeconds, setResetSeconds] = useState(0);

    const hasData = !simulateNoData;
    const cleaningTelemetry = countMissingRows();

    const cleaningRules: CleaningRule[] = useMemo(
        () => [
            {
                id: 'nameCasing',
                label: 'Name Casing',
                description:
                    'Normalize First name, Last name, and Display name to Title Case using Str::title(strtolower($value)).',
                icon: Type,
                completed: simulateAlreadyClean || cleaningTelemetry.mixedCaseRows === 0,
            },
            {
                id: 'departmentNormalization',
                label: 'Department Normalization',
                description:
                    'Canonical map: JHS/Junior High School, College/College Department, Senior High School/Senior High School Department, Grade School/Grade School Department; SGS, BHS, ECE pending confirmation.',
                icon: Building2,
                completed: simulateAlreadyClean || cleaningTelemetry.departmentNormalizationRows === 0,
            },
            {
                id: 'licenseSplitSort',
                label: 'Licenses Split and Sort',
                description:
                    'Split + delimited licenses, then sort alphabetically to normalize equivalent combinations.',
                icon: Scissors,
                completed: simulateAlreadyClean || cleaningTelemetry.licenseNormalizationRows === 0,
            },
            {
                id: 'nullTitleDepartment',
                label: 'Null Title and Department Inference',
                description:
                    'If Title is null, infer role from license (A3 faculty -> Faculty), otherwise set Unknown. Track missing Department rows for fallback mapping.',
                icon: UserCog,
                completed:
                    simulateAlreadyClean ||
                    (cleaningTelemetry.missingTitle === 0 && cleaningTelemetry.missingDepartment === 0),
            },
            {
                id: 'displayNameGarbageDrop',
                label: 'Display Name Garbage Row Filter',
                description: 'Drop rows where Display name is only punctuation or whitespace.',
                icon: Eraser,
                completed: simulateAlreadyClean || cleaningTelemetry.garbageDisplayNameRows === 0,
            },
            {
                id: 'upnPrefixExtract',
                label: 'UPN Prefix Derived Department',
                description:
                    'No destructive cleaning; derive an optional department code field from UPN prefix (Col., CITP., etc.) for analytics.',
                icon: AtSign,
                completed: false,
            },
        ],
        [cleaningTelemetry, simulateAlreadyClean],
    );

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
    }, [cleaningRunning]);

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
        setCleaningRunning(true);
        setCleaningProgress(0);
        setCleaningSeconds(0);
        setCleaningFinished(false);
    };

    const cancelCleaning = () => {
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
                <section className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7">
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">Sanitize Operations</p>
                    <h1 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">
                        Cleaning rules and reset flows are now split into dedicated cards.
                    </h1>
                </section>

                <section className="grid gap-4 lg:grid-cols-2">
                    <article className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">Cleaning</h2>

                        {!cleaningRunning ? (
                            <div className="mt-4 grid gap-3">
                                {cleaningRules.map((rule) => {
                                    const checked = selectedRules[rule.id] ?? false;
                                    const disabled = rule.completed;
                                    const RuleIcon = rule.icon;

                                    return (
                                        <label
                                            key={rule.id}
                                            className={`block rounded-xl p-4 ${
                                                rule.completed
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
                                    disabled={cleaningSeconds > 5}
                                    className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E4BEB9]/35 px-3 py-2 text-sm text-[#FFF4D7] disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                    <Undo2 className="h-4 w-4" />
                                    Cancel Operation
                                </button>
                            </div>
                        )}

                        {cleaningFinished && (
                            <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-[#5BA35B]/65 bg-[#17311E]/40 px-3 py-2 text-sm text-[#FFF4D7]">
                                <CheckCircle2 className="h-4 w-4 text-[#5BA35B]" />
                                Cleaning cycle finished for selected rules.
                            </div>
                        )}
                    </article>

                    <article className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/22 p-5 backdrop-blur-lg sm:p-6">
                        <h2 className="text-lg font-semibold text-[#FFF4D7]">Reset</h2>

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
