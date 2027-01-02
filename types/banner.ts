import type { PaginationParams } from '@/types/api';
import type { EventItem } from '@/types/event';

export type BannerBookingStatus =
  | 'PENDING_APPROVAL'
  | 'PENDING_PAYMENT'
  | 'ACTIVE'
  | 'REJECTED'
  | 'CANCELLED'
  | 'EXPIRED';

export type BannerFilterGroup =
  | 'PENDING_APPROVAL'
  | 'PENDING_PAYMENT'
  | 'ACTIVE'
  | 'HISTORY';

export interface BannerSlotRange {
  bookingId: number;
  status: BannerBookingStatus;
  startAt: string;
  endAt: string;
  eventTitle: string | null;
}

export interface BannerSlotItem {
  id: number;
  slotNumber: number;
  label: string;
  pricePerWeek: number;
  updatedAt: string;
  occupiedRanges: BannerSlotRange[];
}

export interface BannerPaymentInfo {
  bankId: string;
  accountNo: string;
  accountName: string;
  amount: number;
  transferContent: string;
  qrUrl: string | null;
  remainingSeconds: number;
  expiresAt: string | null;
}

export interface BannerBookingItem {
  id: number;
  bookingCode: string;
  eventId: number;
  organizerId: number;
  slotNumber: number;
  amount: number;
  startAt: string;
  endAt: string;
  status: BannerBookingStatus;
  paymentExpiresAt: string | null;
  paidAt: string | null;
  paymentRef: string | null;
  approvedBy: number | null;
  rejectionReason: string | null;
  createdAt: string;
  updatedAt: string;
  event?: Pick<
    EventItem,
    | 'id'
    | 'title'
    | 'slug'
    | 'bannerUrl'
    | 'city'
    | 'startTime'
    | 'endTime'
    | 'status'
    | 'category'
  >;
  organizer?: {
    id: number;
    fullName: string;
    email: string;
    organizationName: string | null;
  };
  payment?: BannerPaymentInfo | null;
}

export interface AdminBannerSummary {
  activeSlotsCount: number;
  totalSlots: number;
  pendingApprovalCount: number;
  pendingPaymentCount: number;
  totalBannerRevenue: number;
}

export interface GetBannerBookingsParams extends PaginationParams {
  group?: BannerFilterGroup;
  search?: string;
}

export interface CreateBannerBookingPayload {
  eventId: number;
  slotNumber: number;
  startDate: string;
}

export interface ReviewBannerBookingPayload {
  approved: boolean;
  rejectionReason?: string;
}
