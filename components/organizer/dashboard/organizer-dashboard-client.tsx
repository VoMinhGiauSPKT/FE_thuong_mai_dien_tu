'use client';

import { cn } from 'cn';
import {
  ArrowUpRight,
  CircleDollarSign,
  Filter,
  ReceiptText,
  ScanLine,
  Wallet,
  X,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Label,
  Line,
  Pie,
  PieChart,
  PolarGrid,
  PolarRadiusAxis,
  RadialBar,
  RadialBarChart,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { EventStatusBadge } from '@/components/shared/event-status-badge';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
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
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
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

const COMBO_CHART_CONFIG = {
  revenue: { label: 'Doanh thu', color: 'var(--chart-1)' },
  ticketsSold: { label: 'Số vé bán', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const OCCUPANCY_CHART_CONFIG = {
  occupancyRate: { label: 'Tỷ lệ lấp đầy (%)', color: 'var(--chart-3)' },
} satisfies ChartConfig;

const CHECKIN_RADIAL_CONFIG = {
  checkInRate: { label: 'Tỷ lệ Check-in', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const FUNNEL_CHART_CONFIG = {
  value: { label: 'Số lượng', color: 'var(--chart-1)' },
} satisfies ChartConfig;

function formatCompactVnd(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}

export function OrganizerDashboardClient() {
  const [days, setDays] = React.useState<DashboardDays>(30);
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

  const eventsList = overview?.eventsList ?? overview?.eventsTable ?? [];
  const selectedEventLabel =
    selectedEventId === 'ALL'
      ? 'Tất cả sự kiện'
      : (eventsList.find((ev) => String(ev.id) === selectedEventId)?.title ??
        'Tất cả sự kiện');

  const totalTierSold = React.useMemo(
    () =>
      (overview?.tierBreakdown ?? []).reduce(
        (sum, item) => sum + item.soldQuantity,
        0,
      ),
    [overview?.tierBreakdown],
  );

  const funnelData = React.useMemo(() => {
    if (!overview) return [];
    return [
      {
        stage: 'Lượt xem',
        value: overview.funnel.totalViews,
        fill: '#4F46E5',
      },
      {
        stage: 'Tạo đơn',
        value: overview.funnel.totalOrdersCreated,
        fill: '#3B82F6',
      },
      {
        stage: 'Thanh toán',
        value: overview.funnel.paidOrdersCount,
        fill: '#059669',
      },
    ];
  }, [overview]);

  const radialCheckInData = React.useMemo(
    () => [
      {
        name: 'Check-in',
        checkInRate: overview?.kpis.checkInRate ?? 0,
        fill: 'var(--color-checkInRate)',
      },
    ],
    [overview?.kpis.checkInRate],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tổng quan Doanh thu
          </h1>
          <p className="text-xs text-muted-foreground">
            Theo dõi doanh thu, tỷ lệ lấp đầy hạng vé và tiến độ check-in theo
            thời gian thực.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={selectedEventId}
            onValueChange={(val) => setSelectedEventId(val ?? 'ALL')}
          >
            <SelectTrigger className="h-9 w-56 bg-card">
              <SelectValue>{selectedEventLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả sự kiện</SelectItem>
              {eventsList.map((ev) => (
                <SelectItem key={ev.id} value={String(ev.id)}>
                  {ev.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            value={[String(days)]}
            onValueChange={(vals) => {
              const latest = vals[vals.length - 1];
              const parsed = Number(latest);
              if (parsed === 7 || parsed === 30 || parsed === 90) {
                setDays(parsed);
              }
            }}
            className="bg-card"
          >
            {DASHBOARD_DAYS_OPTIONS.map((opt) => (
              <ToggleGroupItem
                key={opt.value}
                value={String(opt.value)}
                className="h-9 px-3 text-xs data-pressed:bg-primary data-pressed:text-primary-foreground"
              >
                {opt.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      {selectedEventId !== 'ALL' ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-accent/60 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
            <Filter className="size-3.5" />
            Đang lọc theo sự kiện: {selectedEventLabel}
          </span>
          <div className="flex items-center gap-2">
            <Link
              href={`/organizer/events/${selectedEventId}`}
              className={buttonVariants({
                variant: 'outline',
                size: 'xs',
                className: 'gap-1 bg-card',
              })}
            >
              Mở quản lý sự kiện
              <ArrowUpRight className="size-3" />
            </Link>
            <button
              type="button"
              onClick={() => setSelectedEventId('ALL')}
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
            >
              Gỡ lọc
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {loading || !overview ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : (
        <>
          {/* Hàng 1: 4 Thẻ KPI chuẩn shadcn dashboard-01 */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardDescription>Doanh thu thuần</CardDescription>
                <CardTitle className="text-xl font-bold tabular-nums">
                  {formatCurrencyVnd(overview.kpis.netRevenue)}
                </CardTitle>
                <CardAction>
                  <Badge
                    variant="outline"
                    className="border-primary/25 bg-accent text-primary"
                  >
                    <CircleDollarSign className="size-3" />
                    {overview.days}d
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="text-xs text-muted-foreground">
                Phí sàn (5%): {formatCurrencyVnd(overview.kpis.platformFee)}
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardDescription>Thực nhận dự kiến (95%)</CardDescription>
                <CardTitle className="text-xl font-bold text-emerald-700 tabular-nums">
                  {formatCurrencyVnd(overview.kpis.netPayout)}
                </CardTitle>
                <CardAction>
                  <Badge
                    variant="outline"
                    className="border-emerald-200 bg-emerald-50 text-emerald-700"
                  >
                    <Wallet className="size-3" />
                    95%
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="text-xs text-muted-foreground">
                Giải ngân sau khi sự kiện kết thúc
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardDescription>Giá trị đơn TB (AOV)</CardDescription>
                <CardTitle className="text-xl font-bold tabular-nums">
                  {formatCurrencyVnd(overview.kpis.aov)}
                </CardTitle>
                <CardAction>
                  <Badge variant="outline">
                    <ReceiptText className="size-3" />
                    AOV
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="text-xs text-muted-foreground">
                Tổng vé bán: {overview.kpis.totalTicketsSold} vé
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardDescription>Tỷ lệ Check-in thực tế</CardDescription>
                <CardTitle className="text-xl font-bold tabular-nums">
                  {overview.kpis.checkInRate}%
                </CardTitle>
                <CardAction>
                  <Badge
                    variant="outline"
                    className="border-sky-200 bg-sky-50 text-sky-700"
                  >
                    <ScanLine className="size-3" />
                    QR
                  </Badge>
                </CardAction>
              </CardHeader>
              <CardFooter className="text-xs text-muted-foreground">
                {overview.kpis.totalCheckedIn} / {overview.kpis.totalTicketsSold}{' '}
                vé đã soát vào cổng
              </CardFooter>
            </Card>
          </div>

          {/* Hàng 2: ComposedChart 2 trục (Doanh thu + Số vé bán) + Radial Check-in Gauge */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  Doanh thu &amp; Số vé bán theo ngày
                </CardTitle>
                <CardDescription>
                  Biểu đồ kết hợp 2 trục: Cột Doanh thu (VND) và Đường Số vé bán
                  mỗi ngày.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <ChartContainer
                  config={COMBO_CHART_CONFIG}
                  className="h-72 w-full"
                >
                  <ComposedChart data={overview.revenueChart}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      tickFormatter={(v: string) => v.slice(5)}
                    />
                    <YAxis
                      yAxisId="left"
                      tickLine={false}
                      axisLine={false}
                      width={56}
                      tickFormatter={(v: number) => formatCompactVnd(v)}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tickLine={false}
                      axisLine={false}
                      width={36}
                    />
                    <ChartTooltip
                      content={
                        <ChartTooltipContent
                          labelFormatter={(label) => `Ngày ${String(label)}`}
                          formatter={(value, name) => {
                            const num = Number(value ?? 0);
                            const isRevenue = name === 'revenue';
                            return (
                              <div className="flex flex-1 items-center justify-between gap-4">
                                <span className="text-muted-foreground">
                                  {isRevenue ? 'Doanh thu' : 'Số vé bán'}
                                </span>
                                <span className="font-mono font-semibold tabular-nums">
                                  {isRevenue
                                    ? formatCurrencyVnd(num)
                                    : `${num} vé`}
                                </span>
                              </div>
                            );
                          }}
                        />
                      }
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                    <Bar
                      yAxisId="left"
                      dataKey="revenue"
                      fill="var(--color-revenue)"
                      radius={[4, 4, 0, 0]}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="ticketsSold"
                      stroke="var(--color-ticketsSold)"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  </ComposedChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  Tiến độ Check-in cổng
                </CardTitle>
                <CardDescription>
                  Tỷ lệ khách đã check-in trên tổng số vé đã bán.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center pt-4">
                <ChartContainer
                  config={CHECKIN_RADIAL_CONFIG}
                  className="mx-auto h-56 w-full max-w-56"
                >
                  <RadialBarChart
                    data={radialCheckInData}
                    startAngle={90}
                    endAngle={90 - (360 * overview.kpis.checkInRate) / 100}
                    innerRadius={64}
                    outerRadius={88}
                  >
                    <PolarGrid
                      gridType="circle"
                      radialLines={false}
                      stroke="none"
                      className="first:fill-muted last:fill-card"
                      polarRadius={[70, 56]}
                    />
                    <RadialBar
                      dataKey="checkInRate"
                      background
                      cornerRadius={8}
                    />
                    <PolarRadiusAxis
                      tick={false}
                      tickLine={false}
                      axisLine={false}
                    >
                      <Label
                        content={({ viewBox }) => {
                          if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                            return (
                              <text
                                x={viewBox.cx}
                                y={viewBox.cy}
                                textAnchor="middle"
                                dominantBaseline="middle"
                              >
                                <tspan
                                  x={viewBox.cx}
                                  y={viewBox.cy}
                                  className="fill-foreground text-2xl font-bold"
                                >
                                  {overview.kpis.checkInRate}%
                                </tspan>
                                <tspan
                                  x={viewBox.cx}
                                  y={(viewBox.cy ?? 0) + 20}
                                  className="fill-muted-foreground text-xs"
                                >
                                  {overview.kpis.totalCheckedIn}/
                                  {overview.kpis.totalTicketsSold} vé
                                </tspan>
                              </text>
                            );
                          }
                          return null;
                        }}
                      />
                    </PolarRadiusAxis>
                  </RadialBarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          {/* Hàng 3: Donut vùng vé + Occupancy % theo vùng vé */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  Tỷ trọng vé bán theo hạng vé
                </CardTitle>
                <CardDescription>
                  Di chuột để xem đồng thời số vé bán, tỷ lệ lấp đầy và doanh
                  thu từng hạng vé.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                {overview.tierBreakdown.length === 0 ? (
                  <p className="py-16 text-center text-xs text-muted-foreground">
                    Chưa có dữ liệu vùng vé.
                  </p>
                ) : (
                  <ChartContainer config={{}} className="mx-auto h-64 w-full">
                    <PieChart>
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            hideLabel
                            formatter={(_v, _n, item) => {
                              const row = item.payload as
                                | OrganizerDashboardOverview['tierBreakdown'][number]
                                | undefined;
                              if (!row) return null;
                              return (
                                <div className="space-y-0.5 text-xs">
                                  <p className="font-semibold">{row.tierName}</p>
                                  <p>
                                    Đã bán:{' '}
                                    <strong>
                                      {row.soldQuantity}/{row.totalQuantity} vé
                                    </strong>{' '}
                                    ({row.occupancyRate}%)
                                  </p>
                                  <p className="text-muted-foreground">
                                    Doanh thu:{' '}
                                    <strong className="text-foreground">
                                      {formatCurrencyVnd(row.revenue)}
                                    </strong>
                                  </p>
                                </div>
                              );
                            }}
                          />
                        }
                      />
                      <Pie
                        data={overview.tierBreakdown}
                        dataKey="soldQuantity"
                        nameKey="tierName"
                        innerRadius={56}
                        outerRadius={90}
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
                        <Label
                          content={({ viewBox }) => {
                            if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                              return (
                                <text
                                  x={viewBox.cx}
                                  y={viewBox.cy}
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                >
                                  <tspan
                                    x={viewBox.cx}
                                    y={viewBox.cy}
                                    className="fill-foreground text-xl font-bold"
                                  >
                                    {totalTierSold}
                                  </tspan>
                                  <tspan
                                    x={viewBox.cx}
                                    y={(viewBox.cy ?? 0) + 18}
                                    className="fill-muted-foreground text-[11px]"
                                  >
                                    Vé đã bán
                                  </tspan>
                                </text>
                              );
                            }
                            return null;
                          }}
                        />
                      </Pie>
                    </PieChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  Tỷ lệ lấp đầy theo hạng vé (Occupancy %)
                </CardTitle>
                <CardDescription>
                  So sánh mức độ tiêu thụ của từng hạng vé so với tổng sức chứa.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                {overview.tierBreakdown.length === 0 ? (
                  <p className="py-16 text-center text-xs text-muted-foreground">
                    Chưa có dữ liệu hạng vé.
                  </p>
                ) : (
                  <ChartContainer
                    config={OCCUPANCY_CHART_CONFIG}
                    className="h-64 w-full"
                  >
                    <BarChart
                      data={overview.tierBreakdown.slice(0, 6)}
                      layout="vertical"
                      margin={{ left: 6, right: 16 }}
                    >
                      <CartesianGrid horizontal={false} />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tickFormatter={(v: number) => `${v}%`}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="tierName"
                        tickLine={false}
                        axisLine={false}
                        width={110}
                      />
                      <ChartTooltip
                        content={
                          <ChartTooltipContent
                            hideLabel
                            formatter={(_v, _n, item) => {
                              const row = item.payload as
                                | OrganizerDashboardOverview['tierBreakdown'][number]
                                | undefined;
                              if (!row) return null;
                              return (
                                <div className="space-y-0.5 text-xs">
                                  <p className="font-semibold">{row.tierName}</p>
                                  <p>
                                    Lấp đầy:{' '}
                                    <strong>{row.occupancyRate}%</strong> (
                                    {row.soldQuantity}/{row.totalQuantity})
                                  </p>
                                </div>
                              );
                            }}
                          />
                        }
                      />
                      <Bar
                        dataKey="occupancyRate"
                        fill="var(--color-occupancyRate)"
                        radius={[0, 6, 6, 0]}
                      />
                    </BarChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Hàng 4: Phễu chuyển đổi + Bảng tiến độ từng sự kiện (Cross-filter & Drill-down) */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">Phễu chuyển đổi</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <ChartContainer
                  config={FUNNEL_CHART_CONFIG}
                  className="h-48 w-full"
                >
                  <BarChart
                    data={funnelData}
                    layout="vertical"
                    margin={{ left: 6, right: 16 }}
                  >
                    <CartesianGrid horizontal={false} />
                    <XAxis type="number" hide />
                    <YAxis
                      type="category"
                      dataKey="stage"
                      tickLine={false}
                      axisLine={false}
                      width={82}
                    />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                      {funnelData.map((entry) => (
                        <Cell key={entry.stage} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ChartContainer>

                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="rounded-lg border border-border bg-muted/30 p-2.5">
                    <p className="text-[11px] text-muted-foreground">
                      Conversion Rate
                    </p>
                    <p className="text-sm font-bold text-emerald-600 tabular-nums">
                      {overview.funnel.conversionRate}%
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-muted/30 p-2.5">
                    <p className="text-[11px] text-muted-foreground">
                      Abandonment Rate
                    </p>
                    <p className="text-sm font-bold text-amber-600 tabular-nums">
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
                <CardDescription>
                  Bấm vào dòng để Cross-filter biểu đồ, hoặc bấm mũi tên để xem
                  chi tiết sự kiện.
                </CardDescription>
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
                        {overview.eventsTable.map((ev) => {
                          const isSelected = selectedEventId === String(ev.id);
                          return (
                            <TableRow
                              key={ev.id}
                              onClick={() =>
                                setSelectedEventId((prev) =>
                                  prev === String(ev.id)
                                    ? 'ALL'
                                    : String(ev.id),
                                )
                              }
                              className={cn(
                                'cursor-pointer transition-colors hover:bg-muted/60',
                                isSelected && 'bg-accent/70',
                              )}
                            >
                              <TableCell className="space-y-1">
                                <div className="flex items-center gap-1.5">
                                  <p className="max-w-44 truncate font-medium">
                                    {ev.title}
                                  </p>
                                  <Link
                                    href={`/organizer/events/${ev.id}`}
                                    aria-label={`Xem chi tiết ${ev.title}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-muted-foreground hover:text-primary"
                                  >
                                    <ArrowUpRight className="size-3.5" />
                                  </Link>
                                </div>
                                <EventStatusBadge
                                  status={ev.status as EventStatus}
                                />
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {ev.soldQuantity}/{ev.totalQuantity}
                              </TableCell>
                              <TableCell className="text-right tabular-nums">
                                {ev.checkedInCount}
                              </TableCell>
                              <TableCell className="text-right font-semibold text-primary tabular-nums">
                                {formatCurrencyVnd(ev.netPayout)}
                              </TableCell>
                            </TableRow>
                          );
                        })}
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
