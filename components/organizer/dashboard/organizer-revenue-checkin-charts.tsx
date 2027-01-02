'use client';

import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Label,
  PolarGrid,
  PolarRadiusAxis,
  RadialBar,
  RadialBarChart,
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
import { formatChartBucketLabel } from '@/lib/dashboard-date';
import { formatCompactVnd, formatCurrencyVnd } from '@/lib/format';
import type { OrganizerDashboardOverview } from '@/types/dashboard';

const REVENUE_CHART_CONFIG = {
  revenue: { label: 'Doanh thu vé', color: 'var(--chart-1)' },
  bannerExpense: { label: 'Chi phí Banner', color: 'var(--chart-3)' },
  ticketsSold: { label: 'Số vé bán', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const CHECKIN_RADIAL_CONFIG = {
  checkInRate: { label: 'Tỷ lệ Check-in', color: 'var(--chart-1)' },
} satisfies ChartConfig;

export function OrganizerRevenueCheckinCharts({
  revenueChart,
  bucketUnit,
  kpis,
}: {
  revenueChart: OrganizerDashboardOverview['revenueChart'];
  bucketUnit: 'day' | 'month';
  kpis: OrganizerDashboardOverview['kpis'];
}) {
  const [metricMode, setMetricMode] = React.useState<'revenue' | 'tickets'>(
    'revenue',
  );

  const radialCheckInData = React.useMemo(
    () => [
      {
        name: 'Check-in',
        checkInRate: kpis.checkInRate,
        fill: 'var(--color-checkInRate)',
      },
    ],
    [kpis.checkInRate],
  );

  const remainingTickets = Math.max(
    0,
    kpis.totalTicketsSold - kpis.totalCheckedIn,
  );

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">
            {bucketUnit === 'month'
              ? 'Doanh thu & Số vé bán theo tháng'
              : 'Doanh thu & Số vé bán theo ngày'}
          </CardTitle>
          <CardDescription>
            Di chuột vào cột để xem chi tiết doanh thu và số vé bán.
          </CardDescription>
          <CardAction>
            <ToggleGroup
              variant="outline"
              size="sm"
              spacing={0}
              value={[metricMode]}
              onValueChange={(vals) => {
                const latest = vals[vals.length - 1];
                if (latest === 'revenue' || latest === 'tickets') {
                  setMetricMode(latest);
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
                value="tickets"
                className="h-7 px-2.5 text-xs data-pressed:bg-primary data-pressed:text-primary-foreground"
              >
                Số vé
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
                allowDecimals={metricMode !== 'tickets'}
                tickFormatter={(v: number) =>
                  metricMode === 'tickets' ? String(v) : formatCompactVnd(v)
                }
              />
              <ChartTooltip
                cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
                content={
                  <ChartTooltipContent
                    labelFormatter={(label, payload) => {
                      const row = payload?.[0]?.payload as
                        | OrganizerDashboardOverview['revenueChart'][number]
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
                              {metricMode === 'tickets'
                                ? `Doanh thu: ${formatCurrencyVnd(row.revenue)}`
                                : `Số vé bán: ${row.ticketsSold} vé`}
                            </p>
                          ) : null}
                        </div>
                      );
                    }}
                    formatter={(value, name) => {
                      const num = Number(value ?? 0);
                      const isTickets = name === 'ticketsSold';
                      const label =
                        REVENUE_CHART_CONFIG[
                          name as keyof typeof REVENUE_CHART_CONFIG
                        ]?.label ?? String(name);
                      return (
                        <div className="flex flex-1 items-center justify-between gap-4">
                          <span className="text-muted-foreground">{label}</span>
                          <span className="font-mono font-semibold tabular-nums">
                            {isTickets ? `${num} vé` : formatCurrencyVnd(num)}
                          </span>
                        </div>
                      );
                    }}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              {metricMode === 'revenue' ? (
                <>
                  <Bar
                    dataKey="revenue"
                    fill="var(--color-revenue)"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={36}
                  />
                  <Bar
                    dataKey="bannerExpense"
                    fill="var(--color-bannerExpense)"
                    radius={[5, 5, 0, 0]}
                    maxBarSize={36}
                  />
                </>
              ) : (
                <Bar
                  dataKey="ticketsSold"
                  fill="var(--color-ticketsSold)"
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
          <CardTitle className="text-base">Tiến độ Check-in cổng</CardTitle>
          <CardDescription>
            Tỷ lệ khách đã check-in trên tổng số vé đã bán.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[240px_1fr]">
            <ChartContainer
              config={CHECKIN_RADIAL_CONFIG}
              className="mx-auto h-52 w-52"
            >
              <RadialBarChart
                data={radialCheckInData}
                startAngle={90}
                endAngle={90 - (360 * kpis.checkInRate) / 100}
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
                <RadialBar dataKey="checkInRate" background cornerRadius={8} />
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
                              {kpis.checkInRate}%
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy ?? 0) + 20}
                              className="fill-muted-foreground text-xs"
                            >
                              {kpis.totalCheckedIn}/{kpis.totalTicketsSold} vé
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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Tổng vé đã bán</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {kpis.totalTicketsSold}
                </p>
              </div>
              <div className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
                <p className="text-xs text-emerald-700">Đã check-in</p>
                <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums">
                  {kpis.totalCheckedIn}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-muted/30 p-4">
                <p className="text-xs text-muted-foreground">Chưa check-in</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {remainingTickets}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
