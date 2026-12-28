import type { PaginatedResponse, PaginationParams } from '@/types/api';
import type { EventStatus } from '@/types/event';

export type ComplaintStatus = 'PENDING' | 'PROCESSING' | 'RESOLVED';

export type ComplaintTarget = 'ORGANIZER' | 'ADMIN';

export interface UsedTicketTierSummary {
  id: number;
  name: string;
  count: number;
}

export interface AttendedTierSnapshot {
  tierId: number | null;
  tierName: string;
}

export interface ComplaintCategorySummary {
  id: number;
  name: string;
  slug: string;
}

export interface ComplaintEventSummary {
  id: number;
  categoryId: number;
  category: ComplaintCategorySummary | null;
  title: string;
  slug: string;
  bannerUrl: string | null;
  startTime: string;
  endTime: string;
  venueName: string;
  city: string;
  status: EventStatus;
  organizerName: string | null;
  organizer?: {
    id: number;
    organizationName: string | null;
    fullName: string;
    email: string;
    phone?: string | null;
  };
}

export interface CustomerComplaint {
  id: number;
  eventId: number;
  target: ComplaintTarget;
  title: string;
  content: string;
  imageUrl: string | null;
  attendedTiers: AttendedTierSnapshot[];
  attendedTierNames: string[];
  status: ComplaintStatus;
  organizerReply: string | null;
  organizerRepliedAt: string | null;
  adminReply: string | null;
  adminRepliedAt: string | null;
  handledAt: string | null;
  createdAt: string;
  updatedAt: string;
  canEdit: boolean;
  canDelete: boolean;
  isLocked: boolean;
  event?: ComplaintEventSummary;
}

export interface CustomerComplaintEventItem {
  eventId: number;
  event?: ComplaintEventSummary;
  usedTicketsCount: number;
  lastCheckedInAt: string | null;
  usedTiers: UsedTicketTierSummary[];
  hasOrganizerComplaint: boolean;
  organizerComplaint: CustomerComplaint | null;
  hasAdminComplaint: boolean;
  adminComplaint: CustomerComplaint | null;
}

export interface GetCustomerComplaintsParams extends PaginationParams {
  search?: string;
  categoryId?: number;
}

export interface CreateComplaintPayload {
  eventId: number;
  target: ComplaintTarget;
  title: string;
  content: string;
  selectedTierIds?: number[];
  imageUrl?: string | null;
}

export interface UpdateComplaintPayload {
  title?: string;
  content?: string;
  selectedTierIds?: number[];
  imageUrl?: string | null;
}

export interface OrganizerComplaint {
  id: number;
  eventId: number;
  target: ComplaintTarget;
  title: string;
  content: string;
  imageUrl: string | null;
  attendedTiers: AttendedTierSnapshot[];
  attendedTierNames: string[];
  status: ComplaintStatus;
  organizerReply: string | null;
  organizerRepliedAt: string | null;
  handledAt: string | null;
  createdAt: string;
  updatedAt: string;
  complainer?: {
    id: number;
    fullName: string;
  };
  event?: ComplaintEventSummary;
}

export type OrganizerComplaintHandlingFilter = 'pending' | 'resolved';

export interface OrganizerReplyComplaintPayload {
  reply: string;
}

export interface ComplaintSummary {
  totalComplaints: number;
  pendingCount: number;
  processingCount: number;
  resolvedCount: number;
}

export type OrganizerComplaintsResponse = PaginatedResponse<OrganizerComplaint>;

export interface GetOrganizerComplaintsParams extends PaginationParams {
  search?: string;
  categoryId?: number;
  handlingStatus?: OrganizerComplaintHandlingFilter;
}

export interface AdminComplaint {
  id: number;
  eventId: number;
  target: ComplaintTarget;
  title: string;
  content: string;
  imageUrl: string | null;
  attendedTiers: AttendedTierSnapshot[];
  attendedTierNames: string[];
  status: ComplaintStatus;
  adminReply: string | null;
  adminRepliedAt: string | null;
  intakeReply: string | null;
  intakeRepliedAt: string | null;
  handledBy: number | null;
  handledAt: string | null;
  createdAt: string;
  updatedAt: string;
  handler: {
    id: number;
    fullName: string;
  } | null;
  complainer?: {
    id: number;
    fullName: string;
    email: string;
    phone?: string | null;
  };
  event?: ComplaintEventSummary;
}

export type AdminComplaintHandleMode = 'detail' | 'resolve';

export interface AdminComplaintsResponse extends PaginatedResponse<AdminComplaint> {
  summary: ComplaintSummary;
}

export interface GetAdminComplaintsParams extends PaginationParams {
  search?: string;
  status?: ComplaintStatus[];
  eventId?: number;
  organizerId?: number;
}

export type AdminHandleStatus = Extract<
  ComplaintStatus,
  'PROCESSING' | 'RESOLVED'
>;

export interface AdminHandleComplaintPayload {
  status: AdminHandleStatus;
  adminReply?: string | null;
}
