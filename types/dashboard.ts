import type { PaginationParams } from '@/types/api';

export type DashboardDays = 7 | 30 | 90;

export type SecurityEventType =
  | 'LOGIN_FAILED'
  | 'ORDER_CANCELLED'
  | 'SUSPICIOUS_CANCEL_SPIKE'
  | 'PAYMENT_FAILED'
  | 'CHECKIN_DUPLICATE'
  | 'CHECKIN_INVALID'
  | 'VOUCHER_ABUSE';

export type SecurityLogSeverity = 'INFO' | 'WARNING' | 'CRITICAL';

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
  days: DashboardDays;
  appliedFilters: {
    categoryId: number | null;
    city: string | null;
  };
  filterOptions: {
    categories: Array<{ id: number; name: string }>;
    cities: string[];
  };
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

export interface SlowRouteMetric {
  method: string;
  route: string;
  count: number;
  avgMs: number;
  p95Ms: number;
  maxMs: number;
  slowCount: number;
  error5xxCount: number;
  error4xxCount: number;
}

export interface ErrorRouteMetric {
  method: string;
  route: string;
  count: number;
  error5xxCount: number;
  error4xxCount: number;
  lastStatusCode: number;
  error5xxRate: number;
}

export interface SystemDiagnosticItem {
  id: string;
  level: 'ok' | 'warning' | 'critical';
  metric: string;
  currentValue: string;
  targetValue: string;
  title: string;
  cause: string;
  action: string;
}

export interface SystemHealthMetrics {
  uptimeSeconds: number;
  startedAt: string;
  totalRequests: number;
  sampleSize: number;
  rps1m: number;
  activeRequests: number;
  availabilityRate: number;
  errorRate: number;
  clientErrorRate: number;
  sloComplianceRate: number;
  slowRequestsCount: number;
  avgLatencyMs: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  maxLatencyMs: number;
  statusBreakdown: {
    '2xx': number;
    '4xx': number;
    '5xx': number;
  };
  runtime: {
    rssMb: number;
    heapUsedMb: number;
    heapTotalMb: number;
    externalMb: number;
    eventLoopLagP95Ms: number;
  };
  dependencies: {
    mysql: {
      status: 'UP' | 'DOWN' | 'UNKNOWN';
      pingMs: number | null;
    };
    redis: {
      status: 'UP' | 'DOWN' | 'DISABLED';
      pingMs: number | null;
    };
  };
  slowRoutes: SlowRouteMetric[];
  errorRoutes: ErrorRouteMetric[];
  diagnostics: SystemDiagnosticItem[];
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
}
