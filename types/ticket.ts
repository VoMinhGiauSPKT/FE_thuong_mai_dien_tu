export interface TicketTier {
  id: number;
  eventId: number;
  name: string;
  price: number;
  totalQuantity: number;
  soldQuantity: number;
  availableQuantity: number;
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

export interface CreateTicketTierPayload {
  name: string;
  price: number;
  totalQuantity: number;
}

export type UpdateTicketTierPayload = Partial<CreateTicketTierPayload>;
