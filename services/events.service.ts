import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  CreateEventPayload,
  EventItem,
  GetAdminEventsParams,
  GetOrganizerEventsParams,
  GetPublicEventsParams,
  RejectEventPayload,
  UpdateEventPayload,
} from '@/types/event';

export const eventsService = {
  getPublicEvents(params: GetPublicEventsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<EventItem>>(`/events${qs}`);
  },

  getPublicEventBySlug(slug: string) {
    return apiFetch<EventItem>(`/events/${encodeURIComponent(slug)}`);
  },

  getOrganizerEvents(params: GetOrganizerEventsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<EventItem>>(`/organizer/events${qs}`);
  },

  getOrganizerEventById(id: number) {
    return apiFetch<EventItem>(`/organizer/events/${id}`);
  },

  createEvent(payload: CreateEventPayload) {
    return apiFetch<{ message: string; event: EventItem }>(
      '/organizer/events',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  updateEvent(id: number, payload: UpdateEventPayload) {
    return apiFetch<{ message: string; event: EventItem }>(
      `/organizer/events/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },

  getAdminEvents(params: GetAdminEventsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<EventItem>>(`/admin/events${qs}`);
  },

  getAdminEventById(id: number) {
    return apiFetch<EventItem>(`/admin/events/${id}`);
  },

  approveEvent(id: number) {
    return apiFetch<{ message: string; event: EventItem }>(
      `/admin/events/${id}/approve`,
      {
        method: 'PATCH',
      },
    );
  },

  rejectEvent(id: number, payload: RejectEventPayload) {
    return apiFetch<{ message: string; event: EventItem }>(
      `/admin/events/${id}/reject`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },
};

