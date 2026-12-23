import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  CreateOrderPayload,
  GetOrdersParams,
  Order,
  OrderPaymentInfo,
  OrganizerEventOrdersSummary,
} from '@/types/order';

export const ordersService = {
  createOrder(payload: CreateOrderPayload) {
    return apiFetch<{ message: string; order: Order }>('/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  payMockOrder(orderCode: string) {
    return apiFetch<{ message: string; order: Order }>(
      `/orders/${encodeURIComponent(orderCode)}/pay-mock`,
      {
        method: 'POST',
      },
    );
  },

  cancelOrder(orderCode: string) {
    return apiFetch<{ message: string; order: Order }>(
      `/orders/${encodeURIComponent(orderCode)}/cancel`,
      {
        method: 'POST',
      },
    );
  },

  getMyOrders(params: GetOrdersParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<Order>>(`/orders/my-orders${qs}`);
  },

  getOrderByCode(orderCode: string) {
    return apiFetch<Order>(`/orders/${encodeURIComponent(orderCode)}`);
  },

  getPaymentInfo(orderCode: string) {
    return apiFetch<OrderPaymentInfo>(
      `/orders/${encodeURIComponent(orderCode)}/payment-info`,
    );
  },

  getOrganizerEventOrders(eventId: number, params: GetOrdersParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<
      PaginatedResponse<Order> & { summary: OrganizerEventOrdersSummary }
    >(`/organizer/events/${eventId}/orders${qs}`);
  },

  getAdminOrders(params: GetOrdersParams & { eventId?: number } = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<Order>>(`/admin/orders${qs}`);
  },
};
