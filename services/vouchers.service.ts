import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  AvailableVouchersResponse,
  CreateOrganizerVoucherPayload,
  CreatePlatformVoucherPayload,
  GetVoucherCodesParams,
  GetVouchersParams,
  OrganizerEventVoucherSummary,
  UpdateVoucherPayload,
  Voucher,
  VoucherCodeItem,
  VoucherPreviewResponse,
} from '@/types/voucher';

export const vouchersService = {
  // Public / Customer
  getAvailableForEvent(eventId: number) {
    return apiFetch<AvailableVouchersResponse>(
      `/vouchers/available${buildQueryString({ eventId })}`,
    );
  },

  getMyAvailableForEvent(eventId: number) {
    return apiFetch<AvailableVouchersResponse>(
      `/vouchers/my-available${buildQueryString({ eventId })}`,
    );
  },

  preview(payload: {
    eventId: number;
    subtotalAmount: number;
    voucherCode?: string;
    voucherId?: number;
  }) {
    return apiFetch<VoucherPreviewResponse>('/vouchers/preview', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Organizer
  getOrganizerEventsSummary() {
    return apiFetch<OrganizerEventVoucherSummary[]>(
      '/organizer/vouchers/events-summary',
    );
  },

  getOrganizerVouchers(params: GetVouchersParams = {}) {
    return apiFetch<PaginatedResponse<Voucher>>(
      `/organizer/vouchers${buildQueryString(params)}`,
    );
  },

  getOrganizerVoucherById(id: number) {
    return apiFetch<Voucher>(`/organizer/vouchers/${id}`);
  },

  getOrganizerVoucherCodes(id: number, params: GetVoucherCodesParams = {}) {
    return apiFetch<PaginatedResponse<VoucherCodeItem>>(
      `/organizer/vouchers/${id}/codes${buildQueryString(params)}`,
    );
  },

  createOrganizerVoucher(payload: CreateOrganizerVoucherPayload) {
    return apiFetch<{ message: string; voucher: Voucher }>(
      '/organizer/vouchers',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  updateOrganizerVoucher(id: number, payload: UpdateVoucherPayload) {
    return apiFetch<{ message: string; voucher: Voucher }>(
      `/organizer/vouchers/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },

  toggleOrganizerVoucherStatus(id: number) {
    return apiFetch<{ message: string; voucher: Voucher }>(
      `/organizer/vouchers/${id}/toggle-status`,
      { method: 'PATCH' },
    );
  },

  // Admin
  getAdminVouchers(params: GetVouchersParams = {}) {
    return apiFetch<PaginatedResponse<Voucher>>(
      `/admin/vouchers${buildQueryString(params)}`,
    );
  },

  getAdminVoucherById(id: number) {
    return apiFetch<Voucher>(`/admin/vouchers/${id}`);
  },

  getAdminVoucherCodes(id: number, params: GetVoucherCodesParams = {}) {
    return apiFetch<PaginatedResponse<VoucherCodeItem>>(
      `/admin/vouchers/${id}/codes${buildQueryString(params)}`,
    );
  },

  createPlatformVoucher(payload: CreatePlatformVoucherPayload) {
    return apiFetch<{ message: string; voucher: Voucher }>('/admin/vouchers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updatePlatformVoucher(id: number, payload: UpdateVoucherPayload) {
    return apiFetch<{ message: string; voucher: Voucher }>(
      `/admin/vouchers/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },

  approveVoucherByAdmin(id: number) {
    return apiFetch<{ message: string; voucher: Voucher }>(
      `/admin/vouchers/${id}/approve`,
      { method: 'PATCH' },
    );
  },

  rejectVoucherByAdmin(id: number, reason: string) {
    return apiFetch<{ message: string; voucher: Voucher }>(
      `/admin/vouchers/${id}/reject`,
      {
        method: 'PATCH',
        body: JSON.stringify({ reason }),
      },
    );
  },

  lockVoucherByAdmin(id: number, reason: string) {
    return apiFetch<{ message: string; voucher: Voucher }>(
      `/admin/vouchers/${id}/lock`,
      {
        method: 'PATCH',
        body: JSON.stringify({ reason }),
      },
    );
  },

  unlockVoucherByAdmin(id: number) {
    return apiFetch<{ message: string; voucher: Voucher }>(
      `/admin/vouchers/${id}/unlock`,
      { method: 'PATCH' },
    );
  },
};
