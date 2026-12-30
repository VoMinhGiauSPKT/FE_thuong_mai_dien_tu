import type { PaginationParams } from '@/types/api';
import type { CreateTicketTierPayload } from '@/types/ticket';

export type EventStatus =
  | 'PENDING_APPROVAL'
  | 'PUBLISHED'
  | 'REJECTED'
  | 'COMPLETED';

export type AdminEventTabKey =
  | 'PENDING_APPROVAL'
  | 'ACTIVE'
  | 'FINISHED'
  | 'REJECTED';

export type EventPhase =
  | 'ACTIVE'
  | 'FINISHED'
  | 'UPCOMING'
  | 'ONGOING'
  | 'ENDED'
  | 'PAYOUT_READY';

export type PublicEventPhase = 'UPCOMING' | 'ONGOING' | 'ENDED';

export interface EventCategorySummary {
  id: number;
  name: string;
  slug: string;
  isActive?: boolean;
}

export interface EventOrganizerSummary {
  id: number;
  organizationName: string | null;
  fullName?: string;
  email?: string;
  phone?: string | null;
}

export interface EventItem {
  id: number;
  categoryId: number;
  organizerId: number;
  approvedBy?: number | null;
  title: string;
  slug: string;
  bannerUrl: string | null;
  seatMapUrl?: string | null;
  description: string;
  venueName: string;
  address: string;
  city: string;
  hotline?: string | null;
  supportHotline?: string | null;
  latitude: number | null;
  longitude: number | null;
  startTime: string;
  endTime: string;
  status: EventStatus;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  category?: EventCategorySummary;
  organizer?: EventOrganizerSummary;
}

export interface CreateEventPayload {
  categoryId: number;
  title: string;
  bannerUrl?: string | null;
  seatMapUrl?: string | null;
  description: string;
  venueName: string;
  address: string;
  city: string;
  hotline?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  startTime: string;
  endTime: string;
  ticketTiers?: CreateTicketTierPayload[];
}

export type UpdateEventPayload = Partial<CreateEventPayload>;

export interface RejectEventPayload {
  rejectionReason: string;
}

export interface GetOrganizerEventsParams extends PaginationParams {
  search?: string;
  status?: EventStatus | EventStatus[];
  categoryId?: number;
}

export interface GetAdminEventsParams extends PaginationParams {
  search?: string;
  status?: EventStatus | EventStatus[];
  categoryId?: number;
  city?: string;
  phase?: EventPhase;
}

export interface GetPublicEventsParams extends PaginationParams {
  q?: string;
  category?: string;
  city?: string;
  phase?: 'ALL' | PublicEventPhase;
  from?: string;
  to?: string;
}
