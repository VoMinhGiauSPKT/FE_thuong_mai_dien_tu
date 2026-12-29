'use client';

import { cn } from 'cn';
import * as React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Label,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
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
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { DASHBOARD_CHART_COLORS } from '@/lib/constants';
import { formatCompactVnd, formatCurrencyVnd } from '@/lib/format';
import type { AdminDashboardOverview } from '@/types/dashboard';

const REVENUE_CHART_CONFIG = {
  grossRevenue: { label: 'Tổng giá trị đơn (Gross)', color: 'var(--chart-4)' },
  netRevenue: { label: 'Doanh thu thuần (GMV)', color: 'var(--chart-1)' },
  platformFee: { label: 'Phí sàn (5%)', color: 'var(--chart-2)' },
  ordersCount: { label: 'Số đơn hàng', color: 'var(--chart-3)' },
} satisfies ChartConfig;

export function AdminRevenueCategoryCharts({
  revenueChart,
  categoryBreakdown,
  selectedCategoryId,
  onToggleCategory,
}: {
  revenueChart: AdminDashboardOverview['revenueChart'];
  categoryBreakdown: AdminDashboardOverview['categoryBreakdown'];
  selectedCategoryId: number | null;
  onToggleCategory: (categoryId: number) => void;
}) {
  const [revenueMetricMode, setRevenueMetricMode] = React.useState<
    'revenue' | 'orders'
  >('revenue');

  const totalCategoryRevenue = React.useMemo(
    () => categoryBreakdown.reduce((sum, item) => sum + item.revenue, 0),
    [categoryBreakdown],
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader className="border-b">
          <CardTitle className="text-base">
            Xu hướng Doanh thu &amp; Đơn hàng theo ngày
          </CardTitle>
          <CardDescription>
            Biểu đồ Time-series chuẩn shadcn — di chuột để xem Tooltip đa chiều
            (Gross, Net, Phí sàn, Số đơn).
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
          <ChartContainer config={REVENUE_CHART_CONFIG} className="h-76 w-full">
            <AreaChart data={revenueChart}>
              <defs>
                <linearGradient id="fillNetRevenue" x1="0" y1="0" x2="0" y2="1">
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
                          <p className="font-semibold">Ngày {String(label)}</p>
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
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-mono font-semibold tabular-nums">
                            {isOrders ? `${num} đơn` : formatCurrencyVnd(num)}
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

      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">Cơ cấu theo Danh mục</CardTitle>
          <CardDescription>
            Bấm vào lát cắt để lọc chéo toàn Dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 pt-4">
          {categoryBreakdown.length === 0 ? (
            <p className="py-20 text-center text-xs text-muted-foreground">
              Chưa có dữ liệu doanh thu theo danh mục.
            </p>
          ) : (
            <>
              <ChartContainer config={{}} className="mx-auto h-56 w-full">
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
                                  (row.revenue / totalCategoryRevenue) *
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
                    data={categoryBreakdown}
                    dataKey="revenue"
                    nameKey="categoryName"
                    innerRadius={56}
                    outerRadius={88}
                    paddingAngle={2}
                    className="cursor-pointer"
                    onClick={(_data, index) => {
                      const target = categoryBreakdown[index];
                      if (target) onToggleCategory(target.categoryId);
                    }}
                  >
                    {categoryBreakdown.map((item, idx) => {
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
                            selectedCategoryId === item.categoryId ? 2 : 0
                          }
                        />
                      );
                    })}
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
                                className="fill-foreground text-base font-bold"
                              >
                                {formatCompactVnd(totalCategoryRevenue)}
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
                {categoryBreakdown.map((item, idx) => {
                  const isSelected = selectedCategoryId === item.categoryId;
                  const pct =
                    totalCategoryRevenue > 0
                      ? Math.round((item.revenue / totalCategoryRevenue) * 100)
                      : 0;
                  return (
                    <button
                      key={item.categoryId}
                      type="button"
                      onClick={() => onToggleCategory(item.categoryId)}
                      className={cn(
                        'flex w-full items-center justify-between rounded-md px-2 py-1 text-xs transition-colors hover:bg-muted',
                        isSelected && 'bg-accent font-semibold text-primary',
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
                        <span className="truncate">{item.categoryName}</span>
                      </span>
                      <span className="shrink-0 text-muted-foreground tabular-nums">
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
  );
}
