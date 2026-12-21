import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  ApproveOrganizerPayload,
  AuthUser,
  CreateStaffPayload,
  GetUsersParams,
  RequestOrganizerPayload,
  UpdateUserStatusPayload,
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

  getUsers(params: GetUsersParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<AuthUser>>(`/admin/users${qs}`);
  },

  getUserById(userId: number) {
    return apiFetch<AuthUser>(`/admin/users/${userId}`);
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
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<AuthUser>>(`/organizer/staff${qs}`);
  },

  createStaff(payload: CreateStaffPayload) {
    return apiFetch<{ message: string; user: AuthUser }>('/organizer/staff', {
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
