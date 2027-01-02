import type { PaginatedResponse } from '@/types/api';
import type { EventStatus } from '@/types/event';
import type { OrderStatus } from '@/types/order';

export type StaffReportStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export type OrganizerTargetReportStatus = Extract<
  StaffReportStatus,
  'IN_PROGRESS' | 'RESOLVED'
>;

export interface StaffReportEventOption {
  id: number;
  title: string;
  slug: string;
  bannerUrl: string | null;
  startTime: string;
  endTime: string;
  venueName: string;
  city: string;
  status: EventStatus;
}

export interface StaffReportTierOption {
  id: number;
  name: string;
  price: number;
}

export interface StaffReportOrderOption {
  id: number;
  orderCode: string;
  status: OrderStatus;
  totalAmount: number;
  paidAt: string | null;
  buyerName: string | null;
  tierNames?: string[];
}

export interface StaffReportOrdersSearchResponse {
  totalOrders: number;
  orders: StaffReportOrderOption[];
}

export interface StaffReportOrderSnapshot {
  id: number | null;
  orderCode: string;
  status: OrderStatus | null;
  totalAmount: number | null;
  paidAt: string | null;
  buyerName: string | null;
}

export interface StaffReportItem {
  id: number;
  organizerId: number;
  staffId: number;
  eventId: number;
  orderCodes: string[];
  orders: StaffReportOrderSnapshot[];
  note: string;
  imageUrl: string | null;
  status: StaffReportStatus;
  organizerNote: string | null;
  handledBy: number | null;
  handledAt: string | null;
  createdAt: string;
  updatedAt: string;
  staff: {
    id: number;
    fullName: string;
    email: string;
  } | null;
  event: StaffReportEventOption | null;
  handler: {
    id: number;
    fullName: string;
  } | null;
}

export interface StaffReportSummary {
  totalReports: number;
  openCount: number;
  inProgressCount: number;
  resolvedCount: number;
}

export interface OrganizerStaffReportsResponse
  extends PaginatedResponse<StaffReportItem> {
  summary: StaffReportSummary;
  filterOptions: {
    staffList: Array<{ id: number; fullName: string }>;
  };
}

export interface GetStaffReportsParams {
  page?: number;
  perPage?: number;
  sort?: string;
  eventId?: number;
  staffId?: number;
  status?: StaffReportStatus;
  search?: string;
}

export interface CreateStaffReportPayload {
  eventId: number;
  orderIds?: number[];
  note: string;
  imageUrl?: string | null;
}

export interface UpdateStaffReportPayload {
  orderIds?: number[];
  note?: string;
  imageUrl?: string | null;
}

export interface HandleStaffReportPayload {
  status: OrganizerTargetReportStatus;
  organizerNote?: string | null;
}
