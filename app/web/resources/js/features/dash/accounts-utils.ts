const aliasDepartments = new Set(['JHS', 'SGS', 'BHS', 'ECE']);

export function hasDepartmentAlias(department: string) {
    return aliasDepartments.has(department.trim());
}

export function looksLikeStudent(record: { title: string; licenses: string }) {
    return record.title.toLowerCase().includes('student') || record.licenses.toLowerCase().includes('students');
}

export function isA1StudentCandidate(record: { title: string; licenses: string }) {
    const license = record.licenses.toLowerCase();

    return looksLikeStudent(record) && license.includes('a1 for students');
}

export function maskPassword(value: string) {
    if (!value.trim()) {
        return '??';
    }

    return '•'.repeat(Math.max(8, value.length));
}
