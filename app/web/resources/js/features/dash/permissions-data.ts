import { mockPccnetData } from '@/data/mock-pccnet';

export type PendingPermission = {
    id: number;
    displayName: string;
    userPrincipalName: string;
    role: 'user' | 'admin';
    birthday: string;
    sex: 'Male' | 'Female';
    contactNumber: string;
    address: string;
    createdAt: string;
    updatedAt: string;
    approved: boolean;
};

const seededAddress = [
    'Quezon City, Metro Manila',
    'Pasig City, Metro Manila',
    'Marikina City, Metro Manila',
    'Makati City, Metro Manila',
    'Taguig City, Metro Manila',
    'Mandaluyong City, Metro Manila',
];

export function buildPendingPermissions(simulateNoData: boolean): PendingPermission[] {
    if (simulateNoData) {
        return [];
    }

    return mockPccnetData.slice(0, 22).map((row, index) => ({
        id: row.id,
        displayName: row.displayName,
        userPrincipalName: row.userPrincipalName,
        role: index % 5 === 0 ? 'admin' : 'user',
        birthday: `200${index % 10}-0${(index % 8) + 1}-1${index % 9}`,
        sex: index % 2 === 0 ? 'Female' : 'Male',
        contactNumber: `09${String(70 + index).padStart(2, '0')}${String(1234567 + index).padStart(7, '0')}`,
        address: seededAddress[index % seededAddress.length],
        createdAt: `2026-03-${String((index % 20) + 1).padStart(2, '0')} 08:${String((index * 3) % 60).padStart(2, '0')}`,
        updatedAt: `2026-03-${String((index % 20) + 1).padStart(2, '0')} 12:${String((index * 5) % 60).padStart(2, '0')}`,
        approved: false,
    }));
}
