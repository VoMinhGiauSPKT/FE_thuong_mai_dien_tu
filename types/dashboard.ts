import type { PaginationParams } from '@/types/api';

export type DashboardDays = 7 | 30 | 90;

export type DatePreset =
  | 'today'
  | 'yesterday'
  | '7d'
  | '30d'
  | 'this_month'
  | 'this_year'
  | 'custom';

export type SecurityEventType =
  | 'LOGIN_FAILED'
  | 'ORDER_CANCELLED'
  | 'SUSPICIOUS_CANCEL_SPIKE'
  | 'PAYMENT_FAILED'
  | 'CHECKIN_DUPLICATE'
  | 'CHECKIN_INVALID'
  | 'VOUCHER_ABUSE';

export type SecurityLogSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

export type TrafficSource =
  | 'FACEBOOK'
  | 'TIKTOK'
  | 'INSTAGRAM'
  | 'YOUTUBE'
  | 'ZALO'
  | 'GOOGLE'
  | 'DIRECT'
  | 'OTHER';

export interface TrafficSourceMetric {
  source: TrafficSource;
  visits: number;
  sharePercent: number;
}

export interface SecurityLogItem {
  id: number;
  eventType: SecurityEventType;
  severity: SecurityLogSeverity;
  userId?: number | null;
  actorEmail: string | null;
  targetCode: string | null;
  ipAddress?: string | null;
  detail: string;
  createdAt: string;
}

export interface GetAdminDashboardParams {
  days?: DashboardDays;
  from?: string;
  to?: string;
  categoryId?: number;
  city?: string;
}

export interface GetSecurityLogsParams extends PaginationParams {
  search?: string;
  eventType?: SecurityEventType;
  severity?: SecurityLogSeverity;
}

export interface GeoCityMetric {
  city: string;
  latitude: number;
  longitude: number;
  ordersCount: number;
  paidOrdersCount: number;
  cancelledOrdersCount: number;
  ticketsSold: number;
  revenue: number;
}

export interface AdminDashboardOverview {
  days: number;
  dateRange: {
    from: string;
    to: string;
    prevFrom: string;
    prevTo: string;
    bucketUnit: 'day' | 'month';
  };
  appliedFilters: {
    categoryId: number | null;
    city: string | null;
  };
  filterOptions: {
    categories: Array<{ id: number; name: string; slug: string }>;
    cities: string[];
  };
  kpis: {
    grossRevenue: number;
    netRevenue: number;
    platformFee: number;
    bannerRevenue: number;
    totalProfit: number;
    organizerNetTotal: number;
    aov: number;
    pendingEventsCount: number;
    totalTicketsSold: number;
    totalCheckedIn: number;
  };
  comparison: {
    prevNetRevenue: number;
    netRevenueChangePercent: number | null;
    prevPlatformFee: number;
    platformFeeChangePercent: number | null;
    prevBannerRevenue: number;
    bannerRevenueChangePercent: number | null;
    prevTotalProfit: number;
    totalProfitChangePercent: number | null;
  };
  funnel: {
    totalViews: number;
    totalOrdersCreated: number;
    paidOrdersCount: number;
    totalCheckedIn: number;
    conversionRate: number;
    abandonmentRate: number;
    paymentSuccessRate: number;
    repeatPurchaseRate: number;
    avgOrderCycleSeconds: number;
  };
  revenueChart: Array<{
    date: string;
    grossRevenue: number;
    netRevenue: number;
    platformFee: number;
    bannerRevenue: number;
    ordersCount: number;
  }>;
  orderHealthChart: Array<{
    date: string;
    paidOrders: number;
    cancelledOrders: number;
    cancelRate: number;
  }>;
  categoryBreakdown: Array<{
    categoryId: number;
    categoryName: string;
    revenue: number;
    ticketsSold: number;
  }>;
  geoBreakdown: GeoCityMetric[];
  topEvents: Array<{
    id: number;
    title: string;
    city: string;
    categoryName: string;
    revenue: number;
    ticketsSold: number;
  }>;
  organizerSettlements: Array<{
    organizerId: number;
    organizerName: string;
    eventsCount: number;
    grossSales: number;
    platformFee: number;
    netPayout: number;
  }>;
  trafficSources: TrafficSourceMetric[];
  safety: {
    cancelRate: number;
    paymentFailureRate: number;
    failedLoginsCount: number;
    duplicateCheckinsCount: number;
    invalidCheckinsCount: number;
    paymentFailedCount: number;
    suspiciousUsers: Array<{
      userId: number;
      fullName: string;
      email: string;
      totalOrders: number;
      cancelledCount: number;
    }>;
    securityByType: Array<{
      eventType: SecurityEventType;
      count: number;
      severity: SecurityLogSeverity;
    }>;
    recentAlerts: SecurityLogItem[];
  };
}

export interface GetOrganizerDashboardParams {
  days?: DashboardDays;
  from?: string;
  to?: string;
  eventId?: number;
}

export interface OrganizerDashboardOverview {
  days: number;
  dateRange: {
    from: string;
    to: string;
    prevFrom: string;
    prevTo: string;
    bucketUnit: 'day' | 'month';
  };
  kpis: {
    netRevenue: number;
    platformFee: number;
    netPayout: number;
    bannerExpense: number;
    netProfit: number;
    aov: number;
    totalTicketsSold: number;
    totalCheckedIn: number;
    checkInRate: number;
  };
  comparison: {
    prevNetRevenue: number;
    netRevenueChangePercent: number | null;
    prevNetPayout: number;
    netPayoutChangePercent: number | null;
    prevBannerExpense: number;
    bannerExpenseChangePercent: number | null;
    prevNetProfit: number;
    netProfitChangePercent: number | null;
  };
  funnel: {
    totalViews: number;
    totalOrdersCreated: number;
    paidOrdersCount: number;
    conversionRate: number;
    abandonmentRate: number;
  };
  revenueChart: Array<{
    date: string;
    revenue: number;
    bannerExpense: number;
    ticketsSold: number;
  }>;
  tierBreakdown: Array<{
    tierName: string;
    soldQuantity: number;
    totalQuantity: number;
    occupancyRate: number;
    revenue: number;
  }>;
  eventsList: Array<{
    id: number;
    title: string;
    status: string;
  }>;
  eventsTable: Array<{
    id: number;
    title: string;
    status: string;
    soldQuantity: number;
    totalQuantity: number;
    checkedInCount: number;
    revenue: number;
    netPayout: number;
  }>;
  trafficSources: TrafficSourceMetric[];
}
