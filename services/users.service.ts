import { apiFetch } from '@/lib/api';
import type {
    ApproveOrganizerPayload,
    AuthUser,
    CreateStaffPayload,
    RequestOrganizerPayload,
} from '@/types/auth';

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

    getMyStaff() {
        return apiFetch<AuthUser[]>('/organizer/staff');
    },

    createStaff(payload: CreateStaffPayload) {
        return apiFetch<AuthUser>('/organizer/staff', {
            method: 'POST',
            body: JSON.stringify(payload),
        });
    },
};