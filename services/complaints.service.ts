import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  AdminComplaint,
  AdminComplaintsResponse,
  AdminHandleComplaintPayload,
  CreateComplaintPayload,
  CustomerComplaint,
  CustomerComplaintEventItem,
  GetAdminComplaintsParams,
  GetCustomerComplaintsParams,
  GetOrganizerComplaintsParams,
  OrganizerComplaint,
  OrganizerComplaintsResponse,
  OrganizerReplyComplaintPayload,
  UpdateComplaintPayload,
} from '@/types/complaint';
import type { UploadImageResponse } from '@/types/upload';

export const complaintsService = {
  uploadComplaintImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return apiFetch<UploadImageResponse>('/complaints/upload-image', {
      method: 'POST',
      body: formData,
    });
  },

  getMyComplaintEvents(params: GetCustomerComplaintsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<CustomerComplaintEventItem>>(
      `/complaints/my/events${qs}`,
    );
  },

  getMyComplaintByEvent(eventId: number) {
    return apiFetch<CustomerComplaintEventItem>(
      `/complaints/my/events/${eventId}`,
    );
  },

  createComplaint(payload: CreateComplaintPayload) {
    return apiFetch<{ message: string; complaint: CustomerComplaint }>(
      '/complaints',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  updateMyComplaint(complaintId: number, payload: UpdateComplaintPayload) {
    return apiFetch<{ message: string; complaint: CustomerComplaint }>(
      `/complaints/${complaintId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },

  deleteMyComplaint(complaintId: number) {
    return apiFetch<{ message: string }>(`/complaints/${complaintId}`, {
      method: 'DELETE',
    });
  },

  getOrganizerComplaints(params: GetOrganizerComplaintsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<OrganizerComplaintsResponse>(`/organizer/complaints${qs}`);
  },

  replyOrganizerComplaint(
    complaintId: number,
    payload: OrganizerReplyComplaintPayload,
  ) {
    return apiFetch<{ message: string; complaint: OrganizerComplaint }>(
      `/organizer/complaints/${complaintId}/reply`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },

  getAdminComplaints(params: GetAdminComplaintsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<AdminComplaintsResponse>(`/admin/complaints${qs}`);
  },

  getAdminComplaintById(complaintId: number) {
    return apiFetch<AdminComplaint>(`/admin/complaints/${complaintId}`);
  },

  handleAdminComplaint(
    complaintId: number,
    payload: AdminHandleComplaintPayload,
  ) {
    return apiFetch<{ message: string; complaint: AdminComplaint }>(
      `/admin/complaints/${complaintId}/handle`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },
};
