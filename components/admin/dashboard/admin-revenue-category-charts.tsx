'use client';

import { cn } from 'cn';
import * as React from 'react';
import {
  Bar,
  BarChart,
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
import { formatChartBucketLabel } from '@/lib/dashboard-date';
import { formatCompactVnd, formatCurrencyVnd } from '@/lib/format';
import type { AdminDashboardOverview } from '@/types/dashboard';

const REVENUE_CHART_CONFIG = {
  netRevenue: { label: 'Doanh thu vé', color: 'var(--chart-1)' },
  platformFee: { label: 'Phí sàn (5%)', color: '#10b981' },
  bannerRevenue: { label: 'Doanh thu Banner', color: 'var(--chart-3)' },
  ordersCount: { label: 'Số đơn hàng', color: 'var(--chart-5)' },
} satisfies ChartConfig;

type RevenueChartMode = 'revenue' | 'orders';

export function AdminRevenueCategoryCharts({
  revenueChart,
  bucketUnit,
  categoryBreakdown,
  selectedCategoryId,
  onToggleCategory,
}: {
  revenueChart: AdminDashboardOverview['revenueChart'];
  bucketUnit: 'day' | 'month';
  categoryBreakdown: AdminDashboardOverview['categoryBreakdown'];
  selectedCategoryId: number | null;
  onToggleCategory: (categoryId: number) => void;
}) {
  const [revenueMetricMode, setRevenueMetricMode] =
    React.useState<RevenueChartMode>('revenue');

  const totalCategoryRevenue = React.useMemo(
    () => categoryBreakdown.reduce((sum, item) => sum + item.revenue, 0),
    [categoryBreakdown],
  );

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">
            {bucketUnit === 'month'
              ? 'Doanh thu & Đơn hàng theo tháng'
              : 'Doanh thu & Đơn hàng theo ngày'}
          </CardTitle>
          <CardDescription>
            Di chuột vào cột để xem chi tiết doanh thu thuần, lợi nhuận và số
            đơn.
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
        <CardContent className="pt-4 pb-3">
          <ChartContainer
            config={REVENUE_CHART_CONFIG}
            className="h-80 w-full aspect-auto"
          >
            <BarChart
              data={revenueChart}
              barGap={4}
              barCategoryGap="16%"
              margin={{ top: 12, right: 12, left: 0, bottom: 4 }}
            >
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
                minTickGap={14}
                tickFormatter={(v: string) =>
                  formatChartBucketLabel(v, bucketUnit)
                }
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={54}
                allowDecimals={revenueMetricMode !== 'orders'}
                tickFormatter={(v: number) =>
                  revenueMetricMode === 'orders'
                    ? String(v)
                    : formatCompactVnd(v)
                }
              />
              <ChartTooltip
                cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
                content={
                  <ChartTooltipContent
                    labelFormatter={(label, payload) => {
                      const row = payload?.[0]?.payload as
                        | AdminDashboardOverview['revenueChart'][number]
                        | undefined;
                      const formattedLabel = formatChartBucketLabel(
                        String(label),
                        bucketUnit,
                      );
                      return (
                        <div className="space-y-0.5">
                          <p className="font-semibold">
                            {bucketUnit === 'month' ? 'Tháng' : 'Ngày'}{' '}
                            {formattedLabel}
                          </p>
                          {row ? (
                            <p className="text-[11px] font-normal text-muted-foreground">
                              {revenueMetricMode === 'orders'
                                ? `Doanh thu thuần: ${formatCurrencyVnd(row.netRevenue)}`
                                : `Tổng số đơn: ${row.ordersCount} đơn`}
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
                  <Bar
                    dataKey="netRevenue"
                    fill="var(--color-netRevenue)"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="platformFee"
                    fill="var(--color-platformFee)"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="bannerRevenue"
                    fill="var(--color-bannerRevenue)"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={32}
                  />
                </>
              ) : (
                <Bar
                  dataKey="ordersCount"
                  fill="var(--color-ordersCount)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={44}
                />
              )}
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">Cơ cấu theo Danh mục</CardTitle>
          <CardDescription>
            Bấm vào lát cắt hoặc danh mục để lọc chéo toàn Dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          {categoryBreakdown.length === 0 ? (
            <p className="py-16 text-center text-xs text-muted-foreground">
              Chưa có dữ liệu doanh thu theo danh mục.
            </p>
          ) : (
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[260px_1fr]">
              <ChartContainer config={{}} className="mx-auto h-60 w-60">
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
                    innerRadius={62}
                    outerRadius={96}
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

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {categoryBreakdown.map((item, idx) => {
                  const isSelected = selectedCategoryId === item.categoryId;
                  const pct =
                    totalCategoryRevenue > 0
                      ? ((item.revenue / totalCategoryRevenue) * 100).toFixed(1)
                      : '0.0';
                  return (
                    <button
                      key={item.categoryId}
                      type="button"
                      onClick={() => onToggleCategory(item.categoryId)}
                      className={cn(
                        'flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 text-left text-xs transition-colors hover:bg-muted/60',
                        isSelected &&
                        'border-primary/40 bg-accent text-primary',
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-3 shrink-0 rounded-xs"
                          style={{
                            backgroundColor:
                              DASHBOARD_CHART_COLORS[
                              idx % DASHBOARD_CHART_COLORS.length
                              ],
                          }}
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-foreground">
                            {item.categoryName}
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {item.ticketsSold} vé đã bán
                          </span>
                        </span>
                      </span>
                      <span className="shrink-0 text-right tabular-nums">
                        <span className="block font-semibold text-foreground">
                          {formatCurrencyVnd(item.revenue)}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {pct}%
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
