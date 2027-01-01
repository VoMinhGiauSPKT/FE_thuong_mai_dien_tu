import type { TrafficSource } from '@/types/dashboard';
import type { EventStatus } from '@/types/event';

export interface EventTrackingSummary {
  clickCtaEvents: number;
  viewEvents: number;
  addToCartEvents: number;
  applyVoucherEvents: number;
  beginCheckoutEvents: number;
  purchaseEvents: number;
  visitsCount: number;
  totalOrdersCreated: number;
  paidOrdersCount: number;
  paidRevenue: number;
  totalTicketsSold: number;
  totalCheckedIn: number;
}

export interface EventTrackingFunnel {
  totalViews: number;
  viewSource: 'tracking' | 'cumulative';
  clickCtaCount: number;
  addToCartCount: number;
  beginCheckoutCount: number;
  totalOrdersCreated: number;
  paidOrdersCount: number;
  totalCheckedIn: number;
}

export interface EventTrafficSourceAttribution {
  source: TrafficSource;
  visits: number;
  sharePercent: number;
  ordersCount: number;
  revenue: number;
  revenueSharePercent: number;
  conversionRate: number;
}

export interface EventClickBreakdownItem {
  elementKey: string;
  count: number;
}

export interface EventTierInterestItem {
  ticketTierId: number;
  tierName: string;
  addToCartCount: number;
  soldQuantity: number;
  totalQuantity: number;
}

export interface EventTrackingReportResponse {
  event: {
    id: number;
    title: string;
    slug: string;
    status: EventStatus;
    viewCount: number;
  };
  days: number | null;
  summary: EventTrackingSummary;
  funnel: EventTrackingFunnel;
  trafficSources: EventTrafficSourceAttribution[];
  clickBreakdown: EventClickBreakdownItem[];
  tierInterest: EventTierInterestItem[];
}

export interface GetEventTrackingParams {
  days?: number;
}
