import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  AdminBannerSummary,
  BannerBookingItem,
  BannerSlotItem,
  CreateBannerBookingPayload,
  GetBannerBookingsParams,
  ReviewBannerBookingPayload,
} from '@/types/banner';

export const bannersService = {
  getSlots() {
    return apiFetch<BannerSlotItem[]>('/banners/slots');
  },

  getOrganizerBookings(params: GetBannerBookingsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<BannerBookingItem>>(
      `/organizer/banners${qs}`,
    );
  },

  getOrganizerBookingDetail(id: number) {
    return apiFetch<BannerBookingItem>(`/organizer/banners/${id}`);
  },

  createBooking(payload: CreateBannerBookingPayload) {
    return apiFetch<{ message: string; booking: BannerBookingItem }>(
      '/organizer/banners',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  cancelBooking(id: number) {
    return apiFetch<{ message: string; booking: BannerBookingItem }>(
      `/organizer/banners/${id}/cancel`,
      {
        method: 'PATCH',
      },
    );
  },

  getAdminSummary() {
    return apiFetch<AdminBannerSummary>('/admin/banners/summary');
  },

  getAdminBookings(params: GetBannerBookingsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<BannerBookingItem>>(
      `/admin/banners${qs}`,
    );
  },

  getAdminBookingDetail(id: number) {
    return apiFetch<BannerBookingItem>(`/admin/banners/${id}`);
  },

  reviewBooking(id: number, payload: ReviewBannerBookingPayload) {
    return apiFetch<{ message: string; booking: BannerBookingItem }>(
      `/admin/banners/${id}/review`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },
};
