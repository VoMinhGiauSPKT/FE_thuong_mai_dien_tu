export type DashboardDays = 7 | 30 | 90;

export interface AdminDashboardOverview {
  days: DashboardDays;
  kpis: {
    grossRevenue: number;
    netRevenue: number;
    platformFee: number;
    organizerNetTotal: number;
    aov: number;
    pendingEventsCount: number;
    totalTicketsSold: number;
    totalCheckedIn: number;
  };
  funnel: {
    totalViews: number;
    totalOrdersCreated: number;
    paidOrdersCount: number;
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
    ordersCount: number;
  }>;
  categoryBreakdown: Array<{
    categoryName: string;
    revenue: number;
    ticketsSold: number;
  }>;
  topEvents: Array<{
    id: number;
    title: string;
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
}

export interface SystemHealthMetrics {
  uptimeSeconds: number;
  startedAt: string;
  totalRequests: number;
  errorRate: number;
  p95LatencyMs: number;
  statusBreakdown: {
    '2xx': number;
    '4xx': number;
    '5xx': number;
  };
  latencyTrend: Array<{
    label: string;
    p95LatencyMs: number;
    requests: number;
  }>;
}

export interface OrganizerDashboardOverview {
  days: DashboardDays;
  kpis: {
    netRevenue: number;
    platformFee: number;
    netPayout: number;
    aov: number;
    totalTicketsSold: number;
    totalCheckedIn: number;
    checkInRate: number;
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
    ticketsSold: number;
  }>;
  tierBreakdown: Array<{
    tierName: string;
    soldQuantity: number;
    totalQuantity: number;
    revenue: number;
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
}
