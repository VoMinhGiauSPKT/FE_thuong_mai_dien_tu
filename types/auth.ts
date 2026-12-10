export type UserRole = 'ADMIN' | 'ORGANIZER' | 'STAFF' | 'CUSTOMER';

export interface AuthUser {
    id: number;
    email: string;
    fullName: string;
    role: UserRole;
    phone?: string | null;
    isActive?: boolean;
    createdAt?: string;
}

export interface RegisterPayload {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role?: UserRole;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface AuthResponse {
    accessToken: string;
    user: AuthUser;
}