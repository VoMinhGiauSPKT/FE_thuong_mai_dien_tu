import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type { EventStatus } from '@/types/event';
import type {
  CreateTicketTierPayload,
  EventTicketsResponse,
  GetMyTicketEventsParams,
  MyTicketEventGroup,
  MyTicketItem,
  TicketTier,
  UpdateSeatMapPayload,
  UpdateSeatMapZonesPayload,
  UpdateTicketTierPayload,
} from '@/types/ticket';

export const ticketsService = {
  updateSeatMap(eventId: number, payload: UpdateSeatMapPayload) {
    return apiFetch<{
      message: string;
      seatMapUrl: string | null;
      eventStatus?: EventStatus;
    }>(
      `/organizer/events/${eventId}/seat-map`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },

  updateSeatMapZones(eventId: number, payload: UpdateSeatMapZonesPayload) {
    return apiFetch<{
      message: string;
      eventStatus?: EventStatus;
      ticketTiers: TicketTier[];
    }>(`/organizer/events/${eventId}/seat-map-zones`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  getOrganizerTickets(eventId: number) {
    return apiFetch<EventTicketsResponse>(
      `/organizer/events/${eventId}/ticket-tiers`,
    );
  },

  createTicketTier(eventId: number, payload: CreateTicketTierPayload) {
    return apiFetch<{
      message: string;
      ticketTier: TicketTier;
      eventStatus?: EventStatus;
    }>(
      `/organizer/events/${eventId}/ticket-tiers`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
    );
  },

  updateTicketTier(tierId: number, payload: UpdateTicketTierPayload) {
    return apiFetch<{
      message: string;
      ticketTier: TicketTier;
      eventStatus?: EventStatus;
    }>(
      `/organizer/ticket-tiers/${tierId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(payload),
      },
    );
  },

  deleteTicketTier(tierId: number) {
    return apiFetch<{ message: string; eventStatus?: EventStatus }>(
      `/organizer/ticket-tiers/${tierId}`,
      {
        method: 'DELETE',
      },
    );
  },

  getAdminEventTickets(eventId: number) {
    return apiFetch<EventTicketsResponse>(`/admin/events/${eventId}/tickets`);
  },

  getPublicEventTickets(slug: string) {
    return apiFetch<EventTicketsResponse>(
      `/events/${encodeURIComponent(slug)}/tickets`,
    );
  },

  getMyTicketEvents(params: GetMyTicketEventsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<MyTicketEventGroup>>(
      `/tickets/my-tickets/events${qs}`,
    );
  },

  getMyTickets(eventId?: number) {
    const qs = eventId ? `?eventId=${eventId}` : '';
    return apiFetch<MyTicketItem[]>(`/tickets/my-tickets${qs}`);
  },
};
