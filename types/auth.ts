export type UserRole = 'ADMIN' | 'ORGANIZER' | 'STAFF' | 'CUSTOMER';

export type OrganizerStatus = 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED';

export interface AuthUser {
    id: number;
    email: string;
    fullName: string;
    role: UserRole;
    phone?: string | null;
    organizerStatus: OrganizerStatus;
    organizationName?: string | null;
    organizationBio?: string | null;
    organizerRejectionReason?: string | null;
    parentOrganizerId?: number | null;
    isActive?: boolean;
    createdAt?: string;
}

export interface RegisterPayload {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
}

export interface LoginPayload {
    email: string;
    password: string;
}

export interface AuthResponse {
    accessToken: string;
    user: AuthUser;
}

export interface RequestOrganizerPayload {
    organizationName: string;
    organizationBio?: string;
}

export interface ApproveOrganizerPayload {
    approved: boolean;
    rejectionReason?: string;
}

export interface CreateStaffPayload {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
}

export interface GetUsersParams {
    page?: number;
    perPage?: number;
    fullName?: string;
    email?: string;
    phone?: string;
    organizationName?: string;
    role?: UserRole | UserRole[];
    organizerStatus?: OrganizerStatus | OrganizerStatus[];
    isActive?: boolean;
    sort?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    meta: {
        total: number;
        page: number;
        perPage: number;
        pageCount: number;
    };
}

export interface UpdateUserStatusPayload {
    isActive: boolean;
}