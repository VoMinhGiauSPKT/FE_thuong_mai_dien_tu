import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  CreateStaffReportPayload,
  GetStaffReportsParams,
  HandleStaffReportPayload,
  OrganizerStaffReportsResponse,
  StaffReportEventOption,
  StaffReportItem,
  StaffReportOrdersSearchResponse,
  StaffReportTierOption,
  UpdateStaffReportPayload,
} from '@/types/staff-report';
import type { UploadImageResponse } from '@/types/upload';

export const staffReportService = {
  uploadImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch<UploadImageResponse>('/staff-reports/upload-image', {
      method: 'POST',
      body: formData,
    });
  },

  getStaffEvents() {
    return apiFetch<StaffReportEventOption[]>('/staff-reports/events');
  },

  getEventTiers(eventId: number) {
    return apiFetch<StaffReportTierOption[]>(
      `/staff-reports/events/${eventId}/tiers`,
    );
  },

  searchOrdersForEvent(
    eventId: number,
    params?: { search?: string; ticketTierId?: number },
  ) {
    const qs = buildQueryString({
      ...(params?.search ? { search: params.search } : {}),
      ...(params?.ticketTierId ? { ticketTierId: params.ticketTierId } : {}),
    });
    return apiFetch<StaffReportOrdersSearchResponse>(
      `/staff-reports/events/${eventId}/orders${qs}`,
    );
  },

  getMyReports(params: GetStaffReportsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<StaffReportItem>>(
      `/staff-reports/my${qs}`,
    );
  },

  getMyReportById(id: number) {
    return apiFetch<StaffReportItem>(`/staff-reports/my/${id}`);
  },

  createReport(payload: CreateStaffReportPayload) {
    return apiFetch<{ message: string; report: StaffReportItem }>(
      '/staff-reports',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  updateMyReport(id: number, payload: UpdateStaffReportPayload) {
    return apiFetch<{ message: string; report: StaffReportItem }>(
      `/staff-reports/my/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },

  deleteMyReport(id: number) {
    return apiFetch<{ message: string }>(`/staff-reports/my/${id}`, {
      method: 'DELETE',
    });
  },

  getOrganizerReports(params: GetStaffReportsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<OrganizerStaffReportsResponse>(
      `/organizer/staff-reports${qs}`,
    );
  },

  getOrganizerReportById(id: number) {
    return apiFetch<StaffReportItem>(`/organizer/staff-reports/${id}`);
  },

  handleOrganizerReport(id: number, payload: HandleStaffReportPayload) {
    return apiFetch<{ message: string; report: StaffReportItem }>(
      `/organizer/staff-reports/${id}/handle`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },
};
