import type { PaginationParams } from '@/types/api';

export type OrderStatus = 'PENDING' | 'PAID' | 'CANCELLED' | 'EXPIRED';

export interface OrderEventSummary {
  id: number;
  title: string;
  slug: string;
  bannerUrl: string | null;
  startTime: string;
  endTime: string;
  venueName: string;
  address: string;
  city: string;
}

export interface OrderUserSummary {
  id: number;
  fullName: string;
  email: string;
  phone: string | null;
}

export interface OrderItem {
  id: number;
  orderId: number;
  ticketTierId: number;
  tierName: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface OrderTicketSummary {
  id: number;
  ticketCode: string;
  ticketTierId: number;
  status: 'VALID' | 'USED' | 'CANCELLED';
  checkedInAt: string | null;
  ticketTier?: {
    id: number;
    name: string;
  };
}

export interface Order {
  id: number;
  orderCode: string;
  userId: number;
  eventId: number;
  subtotalAmount?: number;
  organizerDiscountAmount?: number;
  platformDiscountAmount?: number;
  voucherCode?: string | null;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: string;
  paymentRef: string | null;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  event?: OrderEventSummary;
  user?: OrderUserSummary;
  items?: OrderItem[];
  tickets?: OrderTicketSummary[];
}

export interface CreateOrderPayload {
  eventId: number;
  items: Array<{
    ticketTierId: number;
    quantity: number;
  }>;
  voucherCode?: string;
  voucherId?: number;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  sessionKey?: string;
}

export interface GetOrdersParams extends PaginationParams {
  search?: string;
  status?: OrderStatus | OrderStatus[];
}

export interface OrganizerEventOrdersSummary {
  paidOrdersCount: number;
  totalTicketsSold: number;
  totalRevenue: number;
  platformFee: number;
  organizerNetAmount: number;
}

export interface OrderPaymentInfo {
  orderCode: string;
  status: OrderStatus;
  totalAmount: number;
  bankId: string;
  accountNo: string;
  accountName: string;
  transferContent: string;
  qrUrl: string;
}
