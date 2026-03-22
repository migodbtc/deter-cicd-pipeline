export type User = {
    id: number;
    name: string;
    email: string;
    role?: 'admin' | 'superadmin' | null;
    birthday?: string | null;
    sex?: 'female' | 'male' | 'prefer_not_to_say' | null;
    contact_number?: string | null;
    address?: string | null;
    position?: string | null;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at: string;
    [key: string]: unknown;
};

export type Auth = {
    user: User;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};
