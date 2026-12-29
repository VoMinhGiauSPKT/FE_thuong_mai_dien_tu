'use client';

import * as React from 'react';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Label,
  Line,
  PolarGrid,
  PolarRadiusAxis,
  RadialBar,
  RadialBarChart,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Card,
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
import { formatCompactVnd, formatCurrencyVnd } from '@/lib/format';
import type { OrganizerDashboardOverview } from '@/types/dashboard';

const COMBO_CHART_CONFIG = {
  revenue: { label: 'Doanh thu', color: 'var(--chart-1)' },
  ticketsSold: { label: 'Số vé bán', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const CHECKIN_RADIAL_CONFIG = {
  checkInRate: { label: 'Tỷ lệ Check-in', color: 'var(--chart-1)' },
} satisfies ChartConfig;

export function OrganizerRevenueCheckinCharts({
  revenueChart,
  kpis,
}: {
  revenueChart: OrganizerDashboardOverview['revenueChart'];
  kpis: OrganizerDashboardOverview['kpis'];
}) {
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

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader className="border-b">
          <CardTitle className="text-base">
            Doanh thu &amp; Số vé bán theo ngày
          </CardTitle>
          <CardDescription>
            Biểu đồ kết hợp 2 trục: Cột Doanh thu (VND) và Đường Số vé bán mỗi
            ngày.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <ChartContainer config={COMBO_CHART_CONFIG} className="h-72 w-full">
            <ComposedChart data={revenueChart}>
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
          <CardTitle className="text-base">Tiến độ Check-in cổng</CardTitle>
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
        </CardContent>
      </Card>
    </div>
  );
}
