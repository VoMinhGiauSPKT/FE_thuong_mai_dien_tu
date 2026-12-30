import type { PaginationParams } from '@/types/api';

export type PayoutTab = 'NOT_DUE' | 'DUE' | 'PAID';

export type EventPayoutStatus = 'COMPLETED' | 'REVERSED';

export type EventPayoutState = 'NO_REVENUE' | 'NOT_DUE' | 'DUE' | 'PAID';

export interface AdminPayoutItem {
  eventId: number;
  title: string;
  city: string;
  status: string;
  categoryName: string;
  organizerId: number;
  organizerName: string;
  organizerEmail: string;
  startTime: string;
  endTime: string;
  payoutDueAt: string;
  isDue: boolean;
  bucket: PayoutTab;
  paidOrdersCount: number;
  totalRevenue: number;
  platformFee: number;
  netPayout: number;
  paidOutAmount: number;
  remainingAmount: number;
  payoutsCount: number;
  lastPaidAt: string | null;
  openComplaintsCount: number;
  canPayout: boolean;
}

export interface AdminPayoutsKpis {
  holdingAmount: number;
  dueAmount: number;
  totalPaidOut: number;
  notDueCount: number;
  dueCount: number;
  paidCount: number;
}

export interface AdminPayoutsResponse {
  kpis: AdminPayoutsKpis;
  data: AdminPayoutItem[];
  meta: {
    total: number;
    page: number;
    perPage: number;
    pageCount: number;
  };
}

export interface EventPayoutRecord {
  id: number;
  eventId: number;
  organizerId: number;
  amount: number;
  grossRevenueSnapshot: number;
  platformFeeSnapshot: number;
  transferRef: string;
  proofImageUrl: string | null;
  note: string | null;
  status: EventPayoutStatus;
  paidBy: number;
  paidAt: string;
  payer?: {
    id: number;
    fullName: string;
    email: string;
  };
}

export interface EventPayoutHistoryResponse {
  event: {
    id: number;
    title: string;
    city: string;
    organizerId: number;
    organizerName: string;
    organizerEmail: string;
    startTime: string;
    endTime: string;
    status: string;
  };
  summary: {
    totalRevenue: number;
    platformFee: number;
    netPayout: number;
    paidOrdersCount: number;
    paidOutAmount: number;
    remainingAmount: number;
    openComplaintsCount: number;
    payoutDueAt: string;
    isDue: boolean;
    payoutState: EventPayoutState;
  };
  payouts: EventPayoutRecord[];
}

export interface GetAdminPayoutsParams extends PaginationParams {
  tab?: PayoutTab;
  search?: string;
}

export interface CreatePayoutPayload {
  transferRef: string;
  proofImageUrl: string;
  note?: string;
}
