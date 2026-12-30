import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type {
  AdminPayoutsResponse,
  CreatePayoutPayload,
  EventPayoutHistoryResponse,
  EventPayoutRecord,
  GetAdminPayoutsParams,
} from '@/types/payout';

export const payoutsService = {
  getAdminPayouts(params: GetAdminPayoutsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<AdminPayoutsResponse>(`/admin/payouts${qs}`);
  },

  getAdminEventPayoutHistory(eventId: number) {
    return apiFetch<EventPayoutHistoryResponse>(
      `/admin/payouts/${eventId}/history`,
    );
  },

  createPayout(eventId: number, payload: CreatePayoutPayload) {
    return apiFetch<{
      message: string;
      payout: EventPayoutRecord;
    }>(`/admin/payouts/${eventId}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getOrganizerEventPayouts(eventId: number) {
    return apiFetch<EventPayoutHistoryResponse>(
      `/organizer/events/${eventId}/payouts`,
    );
  },
};
