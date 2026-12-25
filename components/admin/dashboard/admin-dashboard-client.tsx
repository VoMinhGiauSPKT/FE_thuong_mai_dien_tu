'use client';

import { cn } from 'cn';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleDollarSign,
  Filter,
  Layers,
  MapPin,
  ReceiptText,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
  X,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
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
import { AdminDashboardTables } from '@/components/admin/dashboard/admin-dashboard-tables';
import { AdminGeoMap } from '@/components/admin/dashboard/admin-geo-map';
import { AdminOperationalSafety } from '@/components/admin/dashboard/admin-operational-safety';
import { AdminSystemHealth } from '@/components/admin/dashboard/admin-system-health';
import { DashboardDaysToggle } from '@/components/shared/dashboard-days-toggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { SessionExpiredError } from '@/lib/api';
import { DASHBOARD_CHART_COLORS } from '@/lib/constants';
import { formatCompactVnd, formatCurrencyVnd } from '@/lib/format';
import { dashboardService } from '@/services/dashboard.service';
import type { AdminDashboardOverview, DashboardDays } from '@/types/dashboard';

const REVENUE_CHART_CONFIG = {
  grossRevenue: { label: 'Tổng giá trị đơn (Gross)', color: 'var(--chart-4)' },
  netRevenue: { label: 'Doanh thu thuần (GMV)', color: 'var(--chart-1)' },
  platformFee: { label: 'Phí sàn (5%)', color: 'var(--chart-2)' },
  ordersCount: { label: 'Số đơn hàng', color: 'var(--chart-3)' },
} satisfies ChartConfig;

const FUNNEL_CHART_CONFIG = {
  value: { label: 'Số lượng', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const RADIAL_SUCCESS_CONFIG = {
  rate: { label: 'Thanh toán thành công', color: 'var(--chart-3)' },
} satisfies ChartConfig;

export function AdminDashboardClient() {
  const [days, setDays] = React.useState<DashboardDays>(30);
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<
    number | null
  >(null);
  const [selectedCity, setSelectedCity] = React.useState<string | null>(null);
  const [cityPopoverOpen, setCityPopoverOpen] = React.useState(false);
  const [revenueMetricMode, setRevenueMetricMode] = React.useState<
    'revenue' | 'orders'
  >('revenue');

  const [overview, setOverview] = React.useState<AdminDashboardOverview | null>(
    null,
  );
  const [loadingOverview, setLoadingOverview] = React.useState(true);

  React.useEffect(() => {
    let ignore = false;

    async function loadOverview() {
      setLoadingOverview(true);
      try {
        const data = await dashboardService.getAdminOverview({
          days,
          categoryId: selectedCategoryId ?? undefined,
          city: selectedCity ?? undefined,
        });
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
  }, [days, selectedCategoryId, selectedCity]);

  const categoryOptions = overview?.filterOptions?.categories ?? [];
  const cityOptions = overview?.filterOptions?.cities ?? [];
  const selectedCategoryName =
    categoryOptions.find((c) => c.id === selectedCategoryId)?.name ??
    'Tất cả danh mục';
  const hasCrossFilters = Boolean(selectedCategoryId || selectedCity);

  const totalCategoryRevenue = React.useMemo(
    () =>
      (overview?.categoryBreakdown ?? []).reduce(
        (sum, item) => sum + item.revenue,
        0,
      ),
    [overview?.categoryBreakdown],
  );

  const funnelChartData = React.useMemo(() => {
    if (!overview) return [];
    const { totalViews, totalOrdersCreated, paidOrdersCount, totalCheckedIn } =
      overview.funnel;
    return [
      {
        stage: 'Lượt xem',
        value: totalViews,
        rate: 100,
        fill: '#4F46E5',
      },
      {
        stage: 'Tạo đơn',
        value: totalOrdersCreated,
        rate:
          totalViews > 0
            ? Number(((totalOrdersCreated / totalViews) * 100).toFixed(1))
            : 0,
        fill: '#3B82F6',
      },
      {
        stage: 'Thanh toán',
        value: paidOrdersCount,
        rate:
          totalOrdersCreated > 0
            ? Number(((paidOrdersCount / totalOrdersCreated) * 100).toFixed(1))
            : 0,
        fill: '#059669',
      },
      {
        stage: 'Đã Check-in',
        value: totalCheckedIn,
        rate:
          overview.kpis.totalTicketsSold > 0
            ? Number(
                (
                  (totalCheckedIn / overview.kpis.totalTicketsSold) *
                  100
                ).toFixed(1),
              )
            : 0,
        fill: '#EA580C',
      },
    ];
  }, [overview]);

  const radialSuccessData = React.useMemo(
    () => [
      {
        name: 'Payment Success',
        rate: overview?.funnel.paymentSuccessRate ?? 0,
        fill: 'var(--color-rate)',
      },
    ],
    [overview?.funnel.paymentSuccessRate],
  );

  function handleResetFilters() {
    setSelectedCategoryId(null);
    setSelectedCity(null);
  }

  return (
    <div className="space-y-5">
      {/* Header & Thanh Bộ lọc động */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Admin BI Dashboard
          </h1>
          <p className="text-xs text-muted-foreground">
            Phân tích đa chiều doanh thu, địa lý đơn hàng, tương tác Cross-filter
            và giám sát an toàn vận hành.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Chọn Danh mục */}
          <Select
            value={selectedCategoryId ? String(selectedCategoryId) : 'ALL'}
            onValueChange={(val) => {
              if (!val || val === 'ALL') {
                setSelectedCategoryId(null);
              } else {
                setSelectedCategoryId(Number(val));
              }
            }}
          >
            <SelectTrigger className="h-9 w-44 bg-card">
              <SelectValue>{selectedCategoryName}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả danh mục</SelectItem>
              {categoryOptions.map((cat) => (
                <SelectItem key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Chọn Thành phố (Popover + Command) */}
          <Popover open={cityPopoverOpen} onOpenChange={setCityPopoverOpen}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    'h-9 w-44 justify-between bg-card font-normal',
                    selectedCity && 'border-primary/40 text-primary',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="truncate">
                      {selectedCity || 'Tất cả thành phố'}
                    </span>
                  </span>
                  <ChevronDown className="size-3.5 shrink-0 opacity-60" />
                </Button>
              }
            />
            <PopoverContent align="end" className="w-60 p-1">
              <Command>
                <CommandInput placeholder="Tìm thành phố..." />
                <CommandList>
                  <CommandEmpty>Không tìm thấy thành phố.</CommandEmpty>
                  <CommandGroup>
                    <CommandItem
                      value="Tất cả thành phố"
                      onSelect={() => {
                        setSelectedCity(null);
                        setCityPopoverOpen(false);
                      }}
                    >
                      <span>Tất cả thành phố</span>
                      {!selectedCity ? (
                        <Check className="ml-auto size-3.5 text-primary" />
                      ) : null}
                    </CommandItem>
                    {cityOptions.map((c) => (
                      <CommandItem
                        key={c}
                        value={c}
                        onSelect={() => {
                          setSelectedCity(c);
                          setCityPopoverOpen(false);
                        }}
                      >
                        <span>{c}</span>
                        {selectedCity === c ? (
                          <Check className="ml-auto size-3.5 text-primary" />
                        ) : null}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          {/* ToggleGroup chọn số ngày chuẩn shadcn dashboard-01 */}
          <DashboardDaysToggle value={days} onChange={setDays} />
        </div>
      </div>

      {/* Thanh Chip hiển thị Cross-filter đang kích hoạt */}
      {hasCrossFilters ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/20 bg-accent/60 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-primary">
            <Filter className="size-3.5" />
            Cross-filter đang bật:
          </span>
          {selectedCategoryId ? (
            <Badge
              variant="outline"
              className="gap-1 border-primary/30 bg-card text-primary"
            >
              Danh mục: {selectedCategoryName}
              <button
                type="button"
                aria-label="Gỡ lọc danh mục"
                onClick={() => setSelectedCategoryId(null)}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
          {selectedCity ? (
            <Badge
              variant="outline"
              className="gap-1 border-cta/40 bg-cta-soft text-cta-soft-foreground"
            >
              Thành phố: {selectedCity}
              <button
                type="button"
                aria-label="Gỡ lọc thành phố"
                onClick={() => setSelectedCity(null)}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={handleResetFilters}
            className="ml-auto gap-1 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            Xóa tất cả
          </Button>
        </div>
      ) : null}

      <Tabs defaultValue="business" className="w-full space-y-5">
        <TabsList variant="line" className="w-full justify-start border-b">
          <TabsTrigger value="business">Tổng quan Kinh doanh (BI)</TabsTrigger>
          <TabsTrigger value="safety" className="gap-1.5">
            <ShieldAlert className="size-3.5" />
            An toàn Vận hành &amp; Hệ thống
            {overview &&
            (overview.safety.failedLoginsCount > 0 ||
              overview.safety.duplicateCheckinsCount > 0 ||
              overview.safety.suspiciousUsers.length > 0) ? (
              <Badge
                variant="outline"
                className="ml-1 border-rose-200 bg-rose-50 px-1.5 text-[10px] text-rose-700"
              >
                Cảnh báo
              </Badge>
            ) : null}
          </TabsTrigger>
        </TabsList>

        {/* ================= TAB 1: KINH DOANH BI ================= */}
        <TabsContent value="business" className="space-y-5">
          {loadingOverview || !overview ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-28 rounded-xl" />
                <Skeleton className="h-28 rounded-xl" />
              </div>
              <div className="grid gap-4 lg:grid-cols-3">
                <Skeleton className="h-80 rounded-xl lg:col-span-2" />
                <Skeleton className="h-80 rounded-xl" />
              </div>
              <Skeleton className="h-80 rounded-xl" />
            </div>
          ) : (
            <>
              {/* Hàng 1: 4 Thẻ KPI chuẩn shadcn dashboard-01 */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader>
                    <CardDescription>Doanh thu thuần (GMV)</CardDescription>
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
                    Gross: {formatCurrencyVnd(overview.kpis.grossRevenue)}
                  </CardFooter>
                </Card>

                <Card>
                  <CardHeader>
                    <CardDescription>Phí sàn thu được (5%)</CardDescription>
                    <CardTitle className="text-xl font-bold text-emerald-700 tabular-nums">
                      {formatCurrencyVnd(overview.kpis.platformFee)}
                    </CardTitle>
                    <CardAction>
                      <Badge
                        variant="outline"
                        className="border-emerald-200 bg-emerald-50 text-emerald-700"
                      >
                        <TrendingUp className="size-3" />
                        5%
                      </Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="text-xs text-muted-foreground">
                    Trả đối tác:{' '}
                    {formatCurrencyVnd(overview.kpis.organizerNetTotal)}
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
                        {overview.kpis.totalTicketsSold} vé
                      </Badge>
                    </CardAction>
                  </CardHeader>
                  <CardFooter className="text-xs text-muted-foreground">
                    Check-in: {overview.kpis.totalCheckedIn}/
                    {overview.kpis.totalTicketsSold} vé
                  </CardFooter>
                </Card>

                <Link href="/admin/events" className="block">
                  <Card className="h-full transition-all hover:-translate-y-0.5 hover:ring-primary/30">
                    <CardHeader>
                      <CardDescription>Sự kiện chờ duyệt</CardDescription>
                      <CardTitle className="text-xl font-bold tabular-nums">
                        {overview.kpis.pendingEventsCount}
                      </CardTitle>
                      <CardAction>
                        <Badge
                          variant="outline"
                          className="border-amber-200 bg-amber-50 text-amber-700"
                        >
                          <Layers className="size-3" />
                          Duyệt
                        </Badge>
                      </CardAction>
                    </CardHeader>
                    <CardFooter className="justify-between text-xs text-primary">
                      <span>Mở hàng đợi kiểm duyệt</span>
                      <ArrowUpRight className="size-3.5" />
                    </CardFooter>
                  </Card>
                </Link>
              </div>

              {/* Hàng 2: AreaChart Interactive + Donut Danh mục (Click Cross-filter) */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <Card className="lg:col-span-2">
                  <CardHeader className="border-b">
                    <CardTitle className="text-base">
                      Xu hướng Doanh thu &amp; Đơn hàng theo ngày
                    </CardTitle>
                    <CardDescription>
                      Biểu đồ Time-series chuẩn shadcn — di chuột để xem Tooltip
                      đa chiều (Gross, Net, Phí sàn, Số đơn).
                    </CardDescription>
                    <CardAction>
                      <ToggleGroup
                        variant="outline"
                        size="sm"
                        spacing={0}
                        value={[revenueMetricMode]}
                        onValueChange={(vals) => {
                          const latest = vals[vals.length - 1];
                          if (latest === 'revenue' || latest === 'orders') {
                            setRevenueMetricMode(latest);
                          }
                        }}
                      >
                        <ToggleGroupItem
                          value="revenue"
                          className="h-7 px-2.5 text-xs data-pressed:bg-primary data-pressed:text-primary-foreground"
                        >
                          Doanh thu
                        </ToggleGroupItem>
                        <ToggleGroupItem
                          value="orders"
                          className="h-7 px-2.5 text-xs data-pressed:bg-primary data-pressed:text-primary-foreground"
                        >
                          Số đơn
                        </ToggleGroupItem>
                      </ToggleGroup>
                    </CardAction>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <ChartContainer
                      config={REVENUE_CHART_CONFIG}
                      className="h-76 w-full"
                    >
                      <AreaChart data={overview.revenueChart}>
                        <defs>
                          <linearGradient
                            id="fillNetRevenue"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="var(--color-netRevenue)"
                              stopOpacity={0.35}
                            />
                            <stop
                              offset="95%"
                              stopColor="var(--color-netRevenue)"
                              stopOpacity={0.02}
                            />
                          </linearGradient>
                          <linearGradient
                            id="fillPlatformFee"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="var(--color-platformFee)"
                              stopOpacity={0.35}
                            />
                            <stop
                              offset="95%"
                              stopColor="var(--color-platformFee)"
                              stopOpacity={0.02}
                            />
                          </linearGradient>
                          <linearGradient
                            id="fillOrdersCount"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="5%"
                              stopColor="var(--color-ordersCount)"
                              stopOpacity={0.35}
                            />
                            <stop
                              offset="95%"
                              stopColor="var(--color-ordersCount)"
                              stopOpacity={0.02}
                            />
                          </linearGradient>
                        </defs>
                        <CartesianGrid vertical={false} />
                        <XAxis
                          dataKey="date"
                          tickLine={false}
                          axisLine={false}
                          tickMargin={8}
                          tickFormatter={(v: string) => v.slice(5)}
                        />
                        <YAxis
                          tickLine={false}
                          axisLine={false}
                          width={56}
                          tickFormatter={(v: number) =>
                            revenueMetricMode === 'revenue'
                              ? formatCompactVnd(v)
                              : String(v)
                          }
                        />
                        <ChartTooltip
                          content={
                            <ChartTooltipContent
                              labelFormatter={(label, payload) => {
                                const row = payload?.[0]?.payload as
                                  | AdminDashboardOverview['revenueChart'][number]
                                  | undefined;
                                return (
                                  <div className="space-y-0.5">
                                    <p className="font-semibold">
                                      Ngày {String(label)}
                                    </p>
                                    {row ? (
                                      <p className="text-[11px] font-normal text-muted-foreground">
                                        {row.ordersCount} đơn • Gross{' '}
                                        {formatCurrencyVnd(row.grossRevenue)}
                                      </p>
                                    ) : null}
                                  </div>
                                );
                              }}
                              formatter={(value, name) => {
                                const num = Number(value ?? 0);
                                const isOrders = name === 'ordersCount';
                                const label =
                                  REVENUE_CHART_CONFIG[
                                    name as keyof typeof REVENUE_CHART_CONFIG
                                  ]?.label ?? String(name);
                                return (
                                  <div className="flex flex-1 items-center justify-between gap-4">
                                    <span className="text-muted-foreground">
                                      {label}
                                    </span>
                                    <span className="font-mono font-semibold tabular-nums">
                                      {isOrders
                                        ? `${num} đơn`
                                        : formatCurrencyVnd(num)}
                                    </span>
                                  </div>
                                );
                              }}
                            />
                          }
                        />
                        <ChartLegend content={<ChartLegendContent />} />

                        {revenueMetricMode === 'revenue' ? (
                          <>
                            <Area
                              type="monotone"
                              dataKey="grossRevenue"
                              stroke="var(--color-grossRevenue)"
                              strokeDasharray="4 4"
                              fill="transparent"
                              strokeWidth={1.5}
                            />
                            <Area
                              type="monotone"
                              dataKey="netRevenue"
                              stroke="var(--color-netRevenue)"
                              fill="url(#fillNetRevenue)"
                              strokeWidth={2}
                            />
                            <Area
                              type="monotone"
                              dataKey="platformFee"
                              stroke="var(--color-platformFee)"
                              fill="url(#fillPlatformFee)"
                              strokeWidth={2}
                            />
                          </>
                        ) : (
                          <Area
                            type="monotone"
                            dataKey="ordersCount"
                            stroke="var(--color-ordersCount)"
                            fill="url(#fillOrdersCount)"
                            strokeWidth={2}
                          />
                        )}
                      </AreaChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                {/* Donut Danh mục — Click Cross-filter */}
                <Card>
                  <CardHeader className="border-b">
                    <CardTitle className="text-base">
                      Cơ cấu theo Danh mục
                    </CardTitle>
                    <CardDescription>
                      Bấm vào lát cắt để lọc chéo toàn Dashboard.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 pt-4">
                    {overview.categoryBreakdown.length === 0 ? (
                      <p className="py-20 text-center text-xs text-muted-foreground">
                        Chưa có dữ liệu doanh thu theo danh mục.
                      </p>
                    ) : (
                      <>
                        <ChartContainer
                          config={{}}
                          className="mx-auto h-56 w-full"
                        >
                          <PieChart>
                            <ChartTooltip
                              content={
                                <ChartTooltipContent
                                  hideLabel
                                  formatter={(_value, _name, item) => {
                                    const row = item.payload as
                                      | AdminDashboardOverview['categoryBreakdown'][number]
                                      | undefined;
                                    if (!row) return null;
                                    const pct =
                                      totalCategoryRevenue > 0
                                        ? (
                                            (row.revenue /
                                              totalCategoryRevenue) *
                                            100
                                          ).toFixed(1)
                                        : '0';
                                    return (
                                      <div className="space-y-1 text-xs">
                                        <p className="font-semibold text-foreground">
                                          {row.categoryName} ({pct}%)
                                        </p>
                                        <p className="text-muted-foreground">
                                          Doanh thu:{' '}
                                          <strong className="text-foreground">
                                            {formatCurrencyVnd(row.revenue)}
                                          </strong>
                                        </p>
                                        <p className="text-muted-foreground">
                                          Số vé bán:{' '}
                                          <strong className="text-foreground">
                                            {row.ticketsSold} vé
                                          </strong>
                                        </p>
                                      </div>
                                    );
                                  }}
                                />
                              }
                            />
                            <Pie
                              data={overview.categoryBreakdown}
                              dataKey="revenue"
                              nameKey="categoryName"
                              innerRadius={56}
                              outerRadius={88}
                              paddingAngle={2}
                              className="cursor-pointer"
                              onClick={(_data, index) => {
                                const target =
                                  overview.categoryBreakdown[index];
                                if (!target) return;
                                setSelectedCategoryId((prev) =>
                                  prev === target.categoryId
                                    ? null
                                    : target.categoryId,
                                );
                              }}
                            >
                              {overview.categoryBreakdown.map((item, idx) => {
                                const isDimmed =
                                  selectedCategoryId !== null &&
                                  selectedCategoryId !== item.categoryId;
                                return (
                                  <Cell
                                    key={item.categoryId}
                                    fill={
                                      DASHBOARD_CHART_COLORS[
                                        idx % DASHBOARD_CHART_COLORS.length
                                      ]
                                    }
                                    fillOpacity={isDimmed ? 0.3 : 1}
                                    stroke={
                                      selectedCategoryId === item.categoryId
                                        ? '#0F172A'
                                        : 'transparent'
                                    }
                                    strokeWidth={
                                      selectedCategoryId === item.categoryId
                                        ? 2
                                        : 0
                                    }
                                  />
                                );
                              })}
                              <Label
                                content={({ viewBox }) => {
                                  if (
                                    viewBox &&
                                    'cx' in viewBox &&
                                    'cy' in viewBox
                                  ) {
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
                                          className="fill-foreground text-base font-bold"
                                        >
                                          {formatCompactVnd(
                                            totalCategoryRevenue,
                                          )}
                                        </tspan>
                                        <tspan
                                          x={viewBox.cx}
                                          y={(viewBox.cy ?? 0) + 18}
                                          className="fill-muted-foreground text-[11px]"
                                        >
                                          Tổng GMV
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

                        <div className="space-y-1.5">
                          {overview.categoryBreakdown.map((item, idx) => {
                            const isSelected =
                              selectedCategoryId === item.categoryId;
                            const pct =
                              totalCategoryRevenue > 0
                                ? Math.round(
                                    (item.revenue / totalCategoryRevenue) * 100,
                                  )
                                : 0;
                            return (
                              <button
                                key={item.categoryId}
                                type="button"
                                onClick={() =>
                                  setSelectedCategoryId((prev) =>
                                    prev === item.categoryId
                                      ? null
                                      : item.categoryId,
                                  )
                                }
                                className={cn(
                                  'flex w-full items-center justify-between rounded-md px-2 py-1 text-xs transition-colors hover:bg-muted',
                                  isSelected &&
                                    'bg-accent font-semibold text-primary',
                                )}
                              >
                                <span className="flex min-w-0 items-center gap-2">
                                  <span
                                    className="size-2.5 shrink-0 rounded-xs"
                                    style={{
                                      backgroundColor:
                                        DASHBOARD_CHART_COLORS[
                                          idx % DASHBOARD_CHART_COLORS.length
                                        ],
                                    }}
                                  />
                                  <span className="truncate">
                                    {item.categoryName}
                                  </span>
                                </span>
                                <span className="shrink-0 tabular-nums text-muted-foreground">
                                  {pct}% • {item.ticketsSold} vé
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Hàng 3: Bản đồ Geo-map Leaflet + Phễu chuyển đổi & Radial Gauge */}
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <AdminGeoMap
                  data={overview.geoBreakdown}
                  selectedCity={selectedCity}
                  onSelectCity={setSelectedCity}
                />

                <Card>
                  <CardHeader className="border-b">
                    <CardTitle className="text-base">
                      Phễu chuyển đổi &amp; Hiệu suất Thanh toán
                    </CardTitle>
                    <CardDescription>
                      Biểu đồ cột ngang 4 bước kết hợp đồng hồ Radial tỷ lệ
                      thanh toán thành công.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-4">
                    <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-5">
                      <div className="sm:col-span-3">
                        <ChartContainer
                          config={FUNNEL_CHART_CONFIG}
                          className="h-52 w-full"
                        >
                          <BarChart
                            data={funnelChartData}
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
                            <ChartTooltip
                              content={
                                <ChartTooltipContent
                                  hideLabel
                                  formatter={(_v, _n, item) => {
                                    const row = item.payload as
                                      | {
                                          stage: string;
                                          value: number;
                                          rate: number;
                                        }
                                      | undefined;
                                    if (!row) return null;
                                    return (
                                      <div className="space-y-0.5 text-xs">
                                        <p className="font-semibold">
                                          {row.stage}
                                        </p>
                                        <p>
                                          Số lượng:{' '}
                                          <strong>
                                            {row.value.toLocaleString()}
                                          </strong>
                                        </p>
                                        <p className="text-muted-foreground">
                                          Tỷ lệ bước: {row.rate}%
                                        </p>
                                      </div>
                                    );
                                  }}
                                />
                              }
                            />
                            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                              {funnelChartData.map((entry) => (
                                <Cell key={entry.stage} fill={entry.fill} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ChartContainer>
                      </div>

                      <div className="sm:col-span-2">
                        <ChartContainer
                          config={RADIAL_SUCCESS_CONFIG}
                          className="mx-auto h-44 w-full max-w-44"
                        >
                          <RadialBarChart
                            data={radialSuccessData}
                            startAngle={90}
                            endAngle={
                              90 -
                              (360 * overview.funnel.paymentSuccessRate) / 100
                            }
                            innerRadius={52}
                            outerRadius={72}
                          >
                            <PolarGrid
                              gridType="circle"
                              radialLines={false}
                              stroke="none"
                              className="first:fill-muted last:fill-card"
                              polarRadius={[58, 46]}
                            />
                            <RadialBar
                              dataKey="rate"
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
                                  if (
                                    viewBox &&
                                    'cx' in viewBox &&
                                    'cy' in viewBox
                                  ) {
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
                                          {overview.funnel.paymentSuccessRate}%
                                        </tspan>
                                        <tspan
                                          x={viewBox.cx}
                                          y={(viewBox.cy ?? 0) + 18}
                                          className="fill-muted-foreground text-[10px]"
                                        >
                                          Paid Rate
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
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                      <div className="rounded-lg border border-border bg-muted/30 p-2.5">
                        <p className="text-[11px] text-muted-foreground">
                          Conversion
                        </p>
                        <p className="text-sm font-bold text-emerald-600 tabular-nums">
                          {overview.funnel.conversionRate}%
                        </p>
                      </div>
                      <div className="rounded-lg border border-border bg-muted/30 p-2.5">
                        <p className="text-[11px] text-muted-foreground">
                          Repeat Buyer
                        </p>
                        <p className="text-sm font-bold text-primary tabular-nums">
                          {overview.funnel.repeatPurchaseRate}%
                        </p>
                      </div>
                      <div className="rounded-lg border border-border bg-muted/30 p-2.5">
                        <p className="text-[11px] text-muted-foreground">
                          TG thanh toán TB
                        </p>
                        <p className="text-sm font-bold tabular-nums">
                          {overview.funnel.avgOrderCycleSeconds}s
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Hàng 4: Top 5 Sự kiện (Drill-down + HoverCard) & Đối soát Nhà tổ chức */}
              <AdminDashboardTables
                topEvents={overview.topEvents}
                organizerSettlements={overview.organizerSettlements}
                onCrossFilterCity={setSelectedCity}
              />
            </>
          )}
        </TabsContent>

        {/* ================= TAB 2: AN TOÀN VẬN HÀNH & HỆ THỐNG ================= */}
        <TabsContent value="safety" className="space-y-6">
          {loadingOverview || !overview ? (
            <Skeleton className="h-96 rounded-xl" />
          ) : (
            <AdminOperationalSafety overview={overview} />
          )}

          <AdminSystemHealth />
        </TabsContent>
      </Tabs>
    </div>
  );
}
