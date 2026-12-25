import type { PaginationParams } from '@/types/api';

export type VoucherIssuerType = 'PLATFORM' | 'ORGANIZER';
export type VoucherDiscountType = 'PERCENT' | 'FIXED_AMOUNT';
export type VoucherVisibility = 'PUBLIC' | 'PRIVATE';
export type VoucherStatus =
  | 'PENDING_APPROVAL'
  | 'ACTIVE'
  | 'PAUSED'
  | 'REJECTED'
  | 'LOCKED_BY_ADMIN';

export interface VoucherEventRef {
  id: number;
  title: string;
  slug: string;
}

export interface VoucherCategoryRef {
  id: number;
  name: string;
}

export interface VoucherOrganizerRef {
  id: number;
  fullName: string;
  organizationName: string | null;
  email: string;
}

export interface Voucher {
  id: number;
  code: string;
  name: string;
  issuerType: VoucherIssuerType;
  organizerId: number | null;
  organizer?: VoucherOrganizerRef | null;
  eventId: number | null;
  event?: VoucherEventRef | null;
  categoryId: number | null;
  category?: VoucherCategoryRef | null;
  discountType: VoucherDiscountType;
  discountValue: number;
  maxDiscountAmount: number | null;
  minOrderAmount: number;
  usageLimit: number;
  usedCount: number;
  perUserLimit: number;
  visibility: VoucherVisibility;
  status: VoucherStatus;
  rejectionReason: string | null;
  pauseReason: string | null;
  startAt: string;
  endAt: string;
  createdAt: string;
  updatedAt: string;
  estimatedMaxBudget: number;
  isExpired: boolean;
  isUpcoming: boolean;
  paidUsageCount: number;
  totalDiscountGranted: number;
}

export interface OrganizerEventVoucherSummary {
  id: number;
  title: string;
  status: string;
  endTime: string;
  minPaidPrice: number | null;
  maxFixedDiscountAllowed: number | null;
}

export interface CreateOrganizerVoucherPayload {
  code: string;
  name: string;
  discountType: VoucherDiscountType;
  discountValue: number;
  maxDiscountAmount?: number | null;
  minOrderAmount?: number;
  usageLimit: number;
  perUserLimit?: number;
  visibility?: VoucherVisibility;
  startAt: string;
  endAt: string;
  eventId?: number | null;
}

export interface CreatePlatformVoucherPayload
  extends CreateOrganizerVoucherPayload {
  categoryId?: number | null;
}

export type UpdateVoucherPayload = Partial<CreatePlatformVoucherPayload>;

export interface GetVouchersParams extends PaginationParams {
  search?: string;
  issuerType?: VoucherIssuerType;
  status?: VoucherStatus | VoucherStatus[];
  visibility?: VoucherVisibility;
  eventId?: number;
}

export interface AvailableVouchersResponse {
  organizerVouchers: Voucher[];
  platformVouchers: Voucher[];
}

export interface VoucherPreviewResponse {
  voucher: {
    id: number;
    code: string;
    name: string;
    issuerType: VoucherIssuerType;
    discountType: VoucherDiscountType;
    discountValue: number;
    maxDiscountAmount: number | null;
    minOrderAmount: number;
  };
  subtotalAmount: number;
  discountAmount: number;
  organizerDiscountAmount: number;
  platformDiscountAmount: number;
  billableAmount: number;
  platformFee: number;
  organizerNetAmount: number;
  totalAmount: number;
  isFreeOrder: boolean;
}
