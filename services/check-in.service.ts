import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  CheckInEventItem,
  EventCheckInSummary,
  GetCheckInEventsParams,
  ScanTicketResult,
} from '@/types/check-in';

export const checkInService = {
  getEvents(params: GetCheckInEventsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<CheckInEventItem>>(
      `/check-in/events${qs}`,
    );
  },

  getEventSummary(eventId: number) {
    return apiFetch<EventCheckInSummary>(
      `/check-in/events/${eventId}/summary`,
    );
  },

  scanTicket(eventId: number, ticketCode: string) {
    return apiFetch<ScanTicketResult>('/check-in/scan', {
      method: 'POST',
      body: JSON.stringify({ eventId, ticketCode }),
    });
  },
};
