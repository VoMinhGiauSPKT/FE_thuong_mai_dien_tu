export type SeatMapPoint = [number, number];

export interface SeatMapPolygonShape {
  type: 'polygon';
  points: SeatMapPoint[];
  color: string;
}

export interface SeatMapRectShape {
  type: 'rect';
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

export interface SeatMapEllipseShape {
  type: 'ellipse';
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  color: string;
}

export type SeatMapPrimitiveShape =
  | SeatMapPolygonShape
  | SeatMapRectShape
  | SeatMapEllipseShape;

export interface SeatMapGroupShape {
  type: 'group';
  color: string;
  shapes: SeatMapPrimitiveShape[];
}

export type SeatMapShape = SeatMapPrimitiveShape | SeatMapGroupShape;

export interface TicketTier {
  id: number;
  eventId: number;
  name: string;
  price: number;
  totalQuantity: number;
  soldQuantity: number;
  availableQuantity: number;
  mapShape?: SeatMapShape | null;
  createdAt: string;
  updatedAt: string;
}

export interface EventTicketsResponse {
  seatMapUrl: string | null;
  ticketTiers: TicketTier[];
}

export interface UpdateSeatMapPayload {
  seatMapUrl: string | null;
}

export interface UpdateSeatMapZonesPayload {
  zones: Array<{
    ticketTierId: number;
    mapShape: SeatMapShape | null;
  }>;
}

export interface CreateTicketTierPayload {
  name: string;
  price: number;
  totalQuantity: number;
  mapShape?: SeatMapShape | null;
}

export type UpdateTicketTierPayload = Partial<CreateTicketTierPayload>;

export type TicketStatus = 'VALID' | 'USED' | 'CANCELLED';

export interface MyTicketItem {
  id: number;
  orderId: number;
  orderItemId: number;
  eventId: number;
  userId: number;
  ticketTierId: number;
  ticketCode: string;
  status: TicketStatus;
  checkedInAt: string | null;
  createdAt: string;
  event?: {
    id: number;
    title: string;
    slug: string;
    bannerUrl: string | null;
    startTime: string;
    endTime: string;
    venueName: string;
    address: string;
    city: string;
    organizerName?: string | null;
    supportHotline?: string | null;
  };
  ticketTier?: {
    id: number;
    name: string;
    price: number;
  };
  order?: {
    id: number;
    orderCode: string;
    status: string;
    paidAt: string | null;
  };
}

export interface MyTicketEventGroup {
  eventId: number;
  event?: MyTicketItem['event'];
  totalTickets: number;
  validCount: number;
  usedCount: number;
  cancelledCount: number;
  tierSummary: Array<{ name: string; count: number }>;
}

export interface GetMyTicketEventsParams {
  page?: number;
  perPage?: number;
  tab?: 'upcoming' | 'past';
  search?: string;
}
