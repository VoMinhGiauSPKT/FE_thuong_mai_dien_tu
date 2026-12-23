'use client';

import {
  Activity,
  AlertTriangle,
  CircleDollarSign,
  Clock,
  Layers,
  ReceiptText,
  Server,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SessionExpiredError } from '@/lib/api';
import {
  DASHBOARD_CHART_COLORS,
  DASHBOARD_DAYS_OPTIONS,
} from '@/lib/constants';
import { formatCurrencyVnd } from '@/lib/format';
import { dashboardService } from '@/services/dashboard.service';
import type {
  AdminDashboardOverview,
  DashboardDays,
  SystemHealthMetrics,
} from '@/types/dashboard';

const REVENUE_CHART_CONFIG = {
  grossRevenue: { label: 'Gross Revenue', color: 'var(--chart-3)' },
  netRevenue: { label: 'Net Revenue (GMV)', color: 'var(--chart-1)' },
  platformFee: { label: 'Phí sàn (5%)', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const LATENCY_CHART_CONFIG = {
  p95LatencyMs: { label: 'p95 Latency (ms)', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const STATUS_CHART_CONFIG = {
  '2xx': { label: '2xx OK', color: '#10b981' },
  '4xx': { label: '4xx Client', color: '#f59e0b' },
  '5xx': { label: '5xx Server', color: '#ef4444' },
} satisfies ChartConfig;

function formatUptime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${seconds % 60}s`;
}

export function AdminDashboardClient() {
  const [days, setDays] = React.useState<DashboardDays>(7);
  const [overview, setOverview] = React.useState<AdminDashboardOverview | null>(
    null,
  );
  const [health, setHealth] = React.useState<SystemHealthMetrics | null>(null);
  const [loadingOverview, setLoadingOverview] = React.useState(true);
  const [loadingHealth, setLoadingHealth] = React.useState(true);

  React.useEffect(() => {
    let ignore = false;

    async function loadOverview() {
      setLoadingOverview(true);
      try {
        const data = await dashboardService.getAdminOverview(days);
        if (!ignore) setOverview(data);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải dữ liệu tổng quan Admin',
        );
      } finally {
        if (!ignore) setLoadingOverview(false);
      }
    }

    void loadOverview();
    return () => {
      ignore = true;
    };
  }, [days]);

  React.useEffect(() => {
    let ignore = false;

    async function loadHealth() {
      setLoadingHealth(true);
      try {
        const data = await dashboardService.getSystemHealth();
        if (!ignore) setHealth(data);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải chỉ số giám sát hệ thống',
        );
      } finally {
        if (!ignore) setLoadingHealth(false);
      }
    }

    void loadHealth();
    return () => {
      ignore = true;
    };
  }, []);

  const statusData = health
    ? [
        { name: '2xx', value: health.statusBreakdown['2xx'], fill: '#10b981' },
        { name: '4xx', value: health.statusBreakdown['4xx'], fill: '#f59e0b' },
        { name: '5xx', value: health.statusBreakdown['5xx'], fill: '#ef4444' },
      ].filter((item) => item.value > 0)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-xs text-muted-foreground">
            Tổng quan KPI thương mại điện tử, đối soát sàn và sức khỏe hệ thống.
          </p>
        </div>

        <Select
          value={String(days)}
          onValueChange={(value) => {
            const parsed = Number(value);
            if (parsed === 7 || parsed === 30 || parsed === 90) {
              setDays(parsed);
            }
          }}
        >
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DASHBOARD_DAYS_OPTIONS.map((opt) => (
              <SelectItem key={opt.value} value={String(opt.value)}>
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Tabs defaultValue="business" className="w-full space-y-5">
        <TabsList variant="line" className="w-full justify-start border-b">
          <TabsTrigger value="business">Tổng quan Kinh doanh</TabsTrigger>
          <TabsTrigger value="health">
            Giám sát Hệ thống (System Health)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="business" className="space-y-5">
          {loadingOverview || !overview ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-24 rounded-xl" />
              </div>
              <Skeleton className="h-80 rounded-xl" />
            </div>
          ) : (
            <>
              {/* Hàng 1: 4 Thẻ KPI */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <CircleDollarSign className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Doanh thu thuần (GMV)
                      </p>
                      <p className="text-lg font-bold">
                        {formatCurrencyVnd(overview.kpis.netRevenue)}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                      <TrendingUp className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Phí sàn (5%)
                      </p>
                      <p className="text-lg font-bold">
                        {formatCurrencyVnd(overview.kpis.platformFee)}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                      <ReceiptText className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Giá trị đơn TB (AOV)
                      </p>
                      <p className="text-lg font-bold">
                        {formatCurrencyVnd(overview.kpis.aov)}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Link href="/admin/events" className="block">
                  <Card className="transition-shadow hover:shadow-md">
                    <CardContent className="flex items-center gap-3 p-4">
                      <div className="flex size-10 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                        <Layers className="size-5" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Sự kiện chờ duyệt
                        </p>
                        <p className="text-lg font-bold">
                          {overview.kpis.pendingEventsCount}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </div>

              {/* Hàng 2: AreaChart + Donut danh mục */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                  <CardHeader className="border-b">
                    <CardTitle className="text-base">
                      Doanh thu theo ngày
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <ChartContainer
                      config={REVENUE_CHART_CONFIG}
                      className="h-72 w-full"
                    >
                      <AreaChart data={overview.revenueChart}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                          dataKey="date"
                          tickLine={false}
                          axisLine={false}
                          tickMargin={8}
                          tickFormatter={(v: string) => v.slice(5)}
                        />
                        <YAxis tickLine={false} axisLine={false} width={60} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area
                          type="monotone"
                          dataKey="grossRevenue"
                          stroke="var(--color-grossRevenue)"
                          fill="var(--color-grossRevenue)"
                          fillOpacity={0.12}
                        />
                        <Area
                          type="monotone"
                          dataKey="netRevenue"
                          stroke="var(--color-netRevenue)"
                          fill="var(--color-netRevenue)"
                          fillOpacity={0.2}
                        />
                        <Area
                          type="monotone"
                          dataKey="platformFee"
                          stroke="var(--color-platformFee)"
                          fill="var(--color-platformFee)"
                          fillOpacity={0.25}
                        />
                      </AreaChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="border-b">
                    <CardTitle className="text-base">
                      Cơ cấu theo danh mục
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    {overview.categoryBreakdown.length === 0 ? (
                      <p className="py-20 text-center text-xs text-muted-foreground">
                        Chưa có dữ liệu doanh thu theo danh mục.
                      </p>
                    ) : (
                      <ChartContainer
                        config={{}}
                        className="mx-auto h-72 w-full"
                      >
                        <PieChart>
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Pie
                            data={overview.categoryBreakdown}
                            dataKey="revenue"
                            nameKey="categoryName"
                            innerRadius={52}
                            outerRadius={88}
                            paddingAngle={2}
                          >
                            {overview.categoryBreakdown.map((item, idx) => (
                              <Cell
                                key={item.categoryName}
                                fill={
                                  DASHBOARD_CHART_COLORS[
                                    idx % DASHBOARD_CHART_COLORS.length
                                  ]
                                }
                              />
                            ))}
                          </Pie>
                        </PieChart>
                      </ChartContainer>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Hàng 3: Phễu chuyển đổi + Top 5 sự kiện */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <Card>
                  <CardHeader className="border-b">
                    <CardTitle className="text-base">
                      Phễu chuyển đổi &amp; Giao dịch
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span>Lượt xem sự kiện</span>
                        <strong>{overview.funnel.totalViews}</strong>
                      </div>
                      <Progress
                        value={overview.funnel.totalViews > 0 ? 100 : 0}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span>Tạo đơn hàng</span>
                        <strong>{overview.funnel.totalOrdersCreated}</strong>
                      </div>
                      <Progress
                        value={
                          overview.funnel.totalViews > 0
                            ? Math.min(
                                100,
                                (overview.funnel.totalOrdersCreated /
                                  overview.funnel.totalViews) *
                                  100,
                              )
                            : 0
                        }
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span>Thanh toán thành công</span>
                        <strong>{overview.funnel.paidOrdersCount}</strong>
                      </div>
                      <Progress value={overview.funnel.paymentSuccessRate} />
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-2 text-center">
                      <div className="rounded-lg border border-border p-2.5">
                        <p className="text-[11px] text-muted-foreground">
                          Payment Success
                        </p>
                        <p className="text-sm font-bold text-emerald-600">
                          {overview.funnel.paymentSuccessRate}%
                        </p>
                      </div>
                      <div className="rounded-lg border border-border p-2.5">
                        <p className="text-[11px] text-muted-foreground">
                          Repeat Buyer
                        </p>
                        <p className="text-sm font-bold text-primary">
                          {overview.funnel.repeatPurchaseRate}%
                        </p>
                      </div>
                      <div className="rounded-lg border border-border p-2.5">
                        <p className="text-[11px] text-muted-foreground">
                          TG thanh toán TB
                        </p>
                        <p className="text-sm font-bold">
                          {overview.funnel.avgOrderCycleSeconds}s
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="border-b">
                    <CardTitle className="text-base">
                      Top 5 sự kiện doanh thu cao
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    {overview.topEvents.length === 0 ? (
                      <p className="py-12 text-center text-xs text-muted-foreground">
                        Chưa có sự kiện phát sinh doanh thu.
                      </p>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Sự kiện</TableHead>
                            <TableHead className="text-right">Vé bán</TableHead>
                            <TableHead className="text-right">
                              Doanh thu
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {overview.topEvents.map((ev) => (
                            <TableRow key={ev.id}>
                              <TableCell className="max-w-48 truncate font-medium">
                                {ev.title}
                              </TableCell>
                              <TableCell className="text-right">
                                {ev.ticketsSold}
                              </TableCell>
                              <TableCell className="text-right font-semibold text-primary">
                                {formatCurrencyVnd(ev.revenue)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Hàng 4: Bảng đối soát Nhà tổ chức */}
              <Card>
                <CardHeader className="border-b">
                  <CardTitle className="text-base">
                    Đối soát Nhà tổ chức
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  {overview.organizerSettlements.length === 0 ? (
                    <p className="py-8 text-center text-xs text-muted-foreground">
                      Chưa có dữ liệu đối soát.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Nhà tổ chức</TableHead>
                            <TableHead className="text-right">
                              Số sự kiện
                            </TableHead>
                            <TableHead className="text-right">
                              Tổng bán
                            </TableHead>
                            <TableHead className="text-right">
                              Phí sàn 5%
                            </TableHead>
                            <TableHead className="text-right">
                              Thực nhận 95%
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {overview.organizerSettlements.map((row) => (
                            <TableRow key={row.organizerId}>
                              <TableCell className="font-medium">
                                {row.organizerName}
                              </TableCell>
                              <TableCell className="text-right">
                                {row.eventsCount}
                              </TableCell>
                              <TableCell className="text-right">
                                {formatCurrencyVnd(row.grossSales)}
                              </TableCell>
                              <TableCell className="text-right text-emerald-700">
                                {formatCurrencyVnd(row.platformFee)}
                              </TableCell>
                              <TableCell className="text-right font-semibold text-primary">
                                {formatCurrencyVnd(row.netPayout)}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        <TabsContent value="health" className="space-y-5">
          {loadingHealth || !health ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-24 rounded-xl" />
                <Skeleton className="h-24 rounded-xl" />
              </div>
              <Skeleton className="h-72 rounded-xl" />
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                      <Server className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Uptime</p>
                      <p className="text-lg font-bold">
                        {formatUptime(health.uptimeSeconds)}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                      <Clock className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        p95 Latency
                      </p>
                      <p className="text-lg font-bold">
                        {health.p95LatencyMs} ms
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                      <AlertTriangle className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Error Rate (5xx)
                      </p>
                      <Badge
                        variant="outline"
                        className={
                          health.errorRate >= 5
                            ? 'border-rose-200 bg-rose-50 text-rose-700'
                            : health.errorRate >= 1
                              ? 'border-amber-200 bg-amber-50 text-amber-700'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        }
                      >
                        {health.errorRate}%
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Activity className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Tổng Request
                      </p>
                      <p className="text-lg font-bold">
                        {health.totalRequests}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                  <CardHeader className="border-b">
                    <CardTitle className="text-base">
                      Độ trễ phản hồi (p95 Latency)
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <ChartContainer
                      config={LATENCY_CHART_CONFIG}
                      className="h-72 w-full"
                    >
                      <LineChart data={health.latencyTrend}>
                        <CartesianGrid vertical={false} />
                        <XAxis
                          dataKey="label"
                          tickLine={false}
                          axisLine={false}
                          tickMargin={8}
                        />
                        <YAxis tickLine={false} axisLine={false} width={45} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Line
                          type="monotone"
                          dataKey="p95LatencyMs"
                          stroke="var(--color-p95LatencyMs)"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="border-b">
                    <CardTitle className="text-base">
                      Tỷ lệ mã HTTP
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4">
                    {statusData.length === 0 ? (
                      <p className="py-20 text-center text-xs text-muted-foreground">
                        Chưa có dữ liệu request.
                      </p>
                    ) : (
                      <ChartContainer
                        config={STATUS_CHART_CONFIG}
                        className="mx-auto h-72 w-full"
                      >
                        <PieChart>
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Pie
                            data={statusData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={52}
                            outerRadius={88}
                            paddingAngle={2}
                          >
                            {statusData.map((entry) => (
                              <Cell key={entry.name} fill={entry.fill} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ChartContainer>
                    )}
                  </CardContent>
                </Card>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
