export interface User {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    is_active: boolean;
}

export interface TenantMembership {
    id: number;
    user: User;
    role: 'OWNER' | 'EMPLOYEE' | 'CLIENT';
    is_active: boolean;
    joined_at: string;
    invited_at: string;
}

export interface InviteUserPayload {
    email: string;
    first_name: string;
    last_name: string;
    role: 'OWNER' | 'EMPLOYEE';
}
