'use client';

import {
  CircleDollarSign,
  ReceiptText,
  ScanLine,
  Wallet,
} from 'lucide-react';
import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { EventStatusBadge } from '@/components/shared/event-status-badge';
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
import { SessionExpiredError } from '@/lib/api';
import {
  DASHBOARD_CHART_COLORS,
  DASHBOARD_DAYS_OPTIONS,
} from '@/lib/constants';
import { formatCurrencyVnd } from '@/lib/format';
import { dashboardService } from '@/services/dashboard.service';
import type {
  DashboardDays,
  OrganizerDashboardOverview,
} from '@/types/dashboard';
import type { EventStatus } from '@/types/event';

const BAR_CHART_CONFIG = {
  revenue: { label: 'Doanh thu', color: 'var(--chart-1)' },
  ticketsSold: { label: 'Số vé bán', color: 'var(--chart-2)' },
} satisfies ChartConfig;

export function OrganizerDashboardClient() {
  const [days, setDays] = React.useState<DashboardDays>(7);
  const [selectedEventId, setSelectedEventId] = React.useState<string>('ALL');
  const [overview, setOverview] =
    React.useState<OrganizerDashboardOverview | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let ignore = false;

    async function loadOverview() {
      setLoading(true);
      try {
        const data = await dashboardService.getOrganizerOverview({
          days,
          eventId:
            selectedEventId === 'ALL' ? undefined : Number(selectedEventId),
        });
        if (!ignore) setOverview(data);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải dữ liệu thống kê Nhà tổ chức',
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadOverview();
    return () => {
      ignore = true;
    };
  }, [days, selectedEventId]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tổng quan Doanh thu
          </h1>
          <p className="text-xs text-muted-foreground">
            Theo dõi doanh thu, tiến độ bán vé và tỷ lệ check-in của các sự kiện
            thuộc bạn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={selectedEventId}
            onValueChange={(val) => setSelectedEventId(val ?? 'ALL')}
          >
            <SelectTrigger className="w-52">
              <SelectValue placeholder="Tất cả sự kiện" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả sự kiện</SelectItem>
              {(overview?.eventsTable ?? []).map((ev) => (
                <SelectItem key={ev.id} value={String(ev.id)}>
                  {ev.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={String(days)}
            onValueChange={(val) => {
              const parsed = Number(val);
              if (parsed === 7 || parsed === 30 || parsed === 90) {
                setDays(parsed);
              }
            }}
          >
            <SelectTrigger className="w-36">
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
      </div>

      {loading || !overview ? (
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
                    Doanh thu thuần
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
                  <Wallet className="size-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Thực nhận dự kiến (95%)
                  </p>
                  <p className="text-lg font-bold">
                    {formatCurrencyVnd(overview.kpis.netPayout)}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Giải ngân sau khi sự kiện kết thúc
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
                  <p className="text-xs text-muted-foreground">AOV</p>
                  <p className="text-lg font-bold">
                    {formatCurrencyVnd(overview.kpis.aov)}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-2 p-4">
                <div className="flex items-center gap-2">
                  <ScanLine className="size-4 text-primary" />
                  <p className="text-xs text-muted-foreground">
                    Tỷ lệ Check-in
                  </p>
                  <span className="ml-auto text-sm font-bold">
                    {overview.kpis.checkInRate}%
                  </span>
                </div>
                <Progress value={overview.kpis.checkInRate} />
                <p className="text-[11px] text-muted-foreground">
                  {overview.kpis.totalCheckedIn} /{' '}
                  {overview.kpis.totalTicketsSold} vé đã quét
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Hàng 2: BarChart + Donut vùng vé */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  Doanh thu &amp; Số vé bán theo ngày
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ChartContainer
                  config={BAR_CHART_CONFIG}
                  className="h-72 w-full"
                >
                  <BarChart data={overview.revenueChart}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tickFormatter={(v: string) => v.slice(5)}
                    />
                    <YAxis tickLine={false} axisLine={false} width={56} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="revenue"
                      fill="var(--color-revenue)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  Tỷ trọng theo vùng vé
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {overview.tierBreakdown.length === 0 ? (
                  <p className="py-20 text-center text-xs text-muted-foreground">
                    Chưa có dữ liệu vùng vé.
                  </p>
                ) : (
                  <ChartContainer config={{}} className="mx-auto h-72 w-full">
                    <PieChart>
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Pie
                        data={overview.tierBreakdown}
                        dataKey="soldQuantity"
                        nameKey="tierName"
                        innerRadius={52}
                        outerRadius={88}
                        paddingAngle={2}
                      >
                        {overview.tierBreakdown.map((item, idx) => (
                          <Cell
                            key={item.tierName}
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

          {/* Hàng 3: Phễu chuyển đổi + Bảng tiến độ sự kiện */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">Phễu chuyển đổi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span>Lượt xem sự kiện</span>
                    <strong>{overview.funnel.totalViews}</strong>
                  </div>
                  <Progress value={overview.funnel.totalViews > 0 ? 100 : 0} />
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
                  <Progress
                    value={
                      overview.funnel.totalOrdersCreated > 0
                        ? (overview.funnel.paidOrdersCount /
                            overview.funnel.totalOrdersCreated) *
                          100
                        : 0
                    }
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2 text-center">
                  <div className="rounded-lg border border-border p-2.5">
                    <p className="text-[11px] text-muted-foreground">
                      Conversion Rate
                    </p>
                    <p className="text-sm font-bold text-emerald-600">
                      {overview.funnel.conversionRate}%
                    </p>
                  </div>
                  <div className="rounded-lg border border-border p-2.5">
                    <p className="text-[11px] text-muted-foreground">
                      Abandonment Rate
                    </p>
                    <p className="text-sm font-bold text-amber-600">
                      {overview.funnel.abandonmentRate}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  Tiến độ từng sự kiện
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {overview.eventsTable.length === 0 ? (
                  <p className="py-12 text-center text-xs text-muted-foreground">
                    Bạn chưa có sự kiện nào.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Sự kiện</TableHead>
                          <TableHead className="text-right">Đã bán</TableHead>
                          <TableHead className="text-right">Check-in</TableHead>
                          <TableHead className="text-right">
                            Thực nhận
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {overview.eventsTable.map((ev) => (
                          <TableRow key={ev.id}>
                            <TableCell className="space-y-1">
                              <p className="max-w-44 truncate font-medium">
                                {ev.title}
                              </p>
                              <EventStatusBadge
                                status={ev.status as EventStatus}
                              />
                            </TableCell>
                            <TableCell className="text-right">
                              {ev.soldQuantity}/{ev.totalQuantity}
                            </TableCell>
                            <TableCell className="text-right">
                              {ev.checkedInCount}
                            </TableCell>
                            <TableCell className="text-right font-semibold text-primary">
                              {formatCurrencyVnd(ev.netPayout)}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
