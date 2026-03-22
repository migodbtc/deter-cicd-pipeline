import {
    AtSign,
    Building2,
    Eraser,
    Scissors,
    Type,
    UserCog
    
} from 'lucide-react';
import type {LucideIcon} from 'lucide-react';

export type CleaningRule = {
    id: string;
    label: string;
    description: string;
    icon: LucideIcon;
    completed: boolean;
};

type CleaningTelemetry = {
    missingTitle: number;
    missingDepartment: number;
    mixedCaseRows: number;
    departmentNormalizationRows: number;
    licenseNormalizationRows: number;
    garbageDisplayNameRows: number;
};

export type CleaningTelemetryRow = {
    displayName: string;
    firstName: string;
    lastName: string;
    title: string;
    department: string;
    licenses: string;
};

function toTitleCase(value: string) {
    return value
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

function isPunctuationOnly(value: string) {
    return /^[^A-Za-z0-9]+$/.test(value);
}

export function collectCleaningTelemetry(rows: CleaningTelemetryRow[]): CleaningTelemetry {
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

    rows.forEach((row) => {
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

export function buildCleaningRules(simulateAlreadyClean: boolean, telemetry: CleaningTelemetry): CleaningRule[] {
    return [
        {
            id: 'nameCasing',
            label: 'Name Casing',
            description:
                'Normalize First name, Last name, and Display name to Title Case using Str::title(strtolower($value)).',
            icon: Type,
            completed: simulateAlreadyClean || telemetry.mixedCaseRows === 0,
        },
        {
            id: 'departmentNormalization',
            label: 'Department Normalization',
            description:
                'Canonical map: JHS/Junior High School, College/College Department, Senior High School/Senior High School Department, Grade School/Grade School Department; SGS, BHS, ECE pending confirmation.',
            icon: Building2,
            completed: simulateAlreadyClean || telemetry.departmentNormalizationRows === 0,
        },
        {
            id: 'licenseSplitSort',
            label: 'Licenses Split and Sort',
            description:
                'Split + delimited licenses, then sort alphabetically to normalize equivalent combinations.',
            icon: Scissors,
            completed: simulateAlreadyClean || telemetry.licenseNormalizationRows === 0,
        },
        {
            id: 'nullTitleDepartment',
            label: 'Null Title and Department Inference',
            description:
                'If Title is null, infer role from license (A3 faculty -> Faculty), otherwise set Unknown. Track missing Department rows for fallback mapping.',
            icon: UserCog,
            completed: simulateAlreadyClean || (telemetry.missingTitle === 0 && telemetry.missingDepartment === 0),
        },
        {
            id: 'displayNameGarbageDrop',
            label: 'Display Name Garbage Row Filter',
            description: 'Drop rows where Display name is only punctuation or whitespace.',
            icon: Eraser,
            completed: simulateAlreadyClean || telemetry.garbageDisplayNameRows === 0,
        },
        {
            id: 'upnPrefixExtract',
            label: 'UPN Prefix Derived Department',
            description:
                'No destructive cleaning; derive an optional department code field from UPN prefix (Col., CITP., etc.) for analytics.',
            icon: AtSign,
            completed: false,
        },
    ];
}
