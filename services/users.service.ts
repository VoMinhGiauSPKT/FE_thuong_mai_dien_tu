import { apiFetch } from '@/lib/api';
import type { PaginatedResponse } from '@/types/api';
import type {
    ApproveOrganizerPayload,
    AuthUser,
    CreateStaffPayload,
    GetUsersParams,
    RequestOrganizerPayload,
    UpdateUserStatusPayload,
} from '@/types/auth';

function buildUsersQueryString(params: GetUsersParams = {}): string {
    const searchParams = new URLSearchParams();
    if (params.page !== undefined) {
        searchParams.set('page', String(params.page));
    }
    if (params.perPage !== undefined) {
        searchParams.set('perPage', String(params.perPage));
    }
    if (params.fullName) {
        searchParams.set('fullName', params.fullName);
    }
    if (params.email) {
        searchParams.set('email', params.email);
    }
    if (params.phone) {
        searchParams.set('phone', params.phone);
    }
    if (params.organizationName) {
        searchParams.set('organizationName', params.organizationName);
    }
    if (params.role) {
        const roleValue = Array.isArray(params.role)
            ? params.role.join(',')
            : params.role;
        if (roleValue) searchParams.set('role', roleValue);
    }
    if (params.organizerStatus) {
        const statusValue = Array.isArray(params.organizerStatus)
            ? params.organizerStatus.join(',')
            : params.organizerStatus;
        if (statusValue) searchParams.set('organizerStatus', statusValue);
    }
    if (params.isActive !== undefined) {
        searchParams.set('isActive', String(params.isActive));
    }
    if (params.sort) {
        searchParams.set('sort', params.sort);
    }

    const qs = searchParams.toString();
    return qs ? `?${qs}` : '';
}

export const usersService = {
    requestOrganizer(payload: RequestOrganizerPayload) {
        return apiFetch<{ message: string; user: AuthUser }>(
            '/users/request-organizer',
            {
                method: 'POST',
                body: JSON.stringify(payload),
            },
        );
    },

    getUsers(params: GetUsersParams = {}) {
        const qs = buildUsersQueryString(params);
        return apiFetch<PaginatedResponse<AuthUser>>(`/admin/users${qs}`);
    },

    getUserById(userId: number) {
        return apiFetch<AuthUser>(`/admin/users/${userId}`);
    },

    getOrganizerRequests() {
        return apiFetch<AuthUser[]>('/admin/users/organizer-requests');
    },

    approveOrganizer(userId: number, payload: ApproveOrganizerPayload) {
        return apiFetch<{ message: string; user: AuthUser }>(
            `/admin/users/${userId}/approve-organizer`,
            {
                method: 'PATCH',
                body: JSON.stringify(payload),
            },
        );
    },

    updateUserStatus(userId: number, payload: UpdateUserStatusPayload) {
        return apiFetch<{ message: string; user: AuthUser }>(
            `/admin/users/${userId}/status`,
            {
                method: 'PATCH',
                body: JSON.stringify(payload),
            },
        );
    },

    getMyStaff(params: GetUsersParams = {}) {
        const qs = buildUsersQueryString(params);
        return apiFetch<PaginatedResponse<AuthUser>>(`/organizer/staff${qs}`);
    },

    createStaff(payload: CreateStaffPayload) {
        return apiFetch<AuthUser>('/organizer/staff', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },

    updateStaffStatus(staffId: number, payload: UpdateUserStatusPayload) {
        return apiFetch<{ message: string; user: AuthUser }>(
            `/organizer/staff/${staffId}/status`,
            {
                method: 'PATCH',
                body: JSON.stringify(payload),
            },
        );
    },
};