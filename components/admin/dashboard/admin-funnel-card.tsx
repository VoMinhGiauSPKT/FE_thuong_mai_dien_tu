'use client';

import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import type { AdminDashboardOverview } from '@/types/dashboard';

const FUNNEL_CHART_CONFIG = {
  value: { label: 'Số lượng', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const RADIAL_SUCCESS_CONFIG = {
  rate: { label: 'Thanh toán thành công', color: 'var(--chart-3)' },
} satisfies ChartConfig;

export function AdminFunnelCard({
  funnel,
  totalTicketsSold,
}: {
  funnel: AdminDashboardOverview['funnel'];
  totalTicketsSold: number;
}) {
  const funnelChartData = React.useMemo(() => {
    const { totalViews, totalOrdersCreated, paidOrdersCount, totalCheckedIn } =
      funnel;
    return [
      { stage: 'Lượt xem', value: totalViews, rate: 100, fill: '#38BDF8' },
      {
        stage: 'Tạo đơn',
        value: totalOrdersCreated,
        rate:
          totalViews > 0
            ? Number(((totalOrdersCreated / totalViews) * 100).toFixed(1))
            : 0,
        fill: '#0088FF',
      },
      {
        stage: 'Thanh toán',
        value: paidOrdersCount,
        rate:
          totalOrdersCreated > 0
            ? Number(((paidOrdersCount / totalOrdersCreated) * 100).toFixed(1))
            : 0,
        fill: '#10B981',
      },
      {
        stage: 'Đã Check-in',
        value: totalCheckedIn,
        rate:
          totalTicketsSold > 0
            ? Number(((totalCheckedIn / totalTicketsSold) * 100).toFixed(1))
            : 0,
        fill: '#FF7A3D',
      },
    ];
  }, [funnel, totalTicketsSold]);

  const radialSuccessData = React.useMemo(
    () => [
      {
        name: 'Payment Success',
        rate: funnel.paymentSuccessRate,
        fill: 'var(--color-rate)',
      },
    ],
    [funnel.paymentSuccessRate],
  );

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">
          Phễu chuyển đổi &amp; Hiệu suất Thanh toán
        </CardTitle>
        <CardDescription>
          Biểu đồ cột ngang 4 bước kết hợp đồng hồ Radial tỷ lệ thanh toán
          thành công.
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
                          | { stage: string; value: number; rate: number }
                          | undefined;
                        if (!row) return null;
                        return (
                          <div className="space-y-0.5 text-xs">
                            <p className="font-semibold">{row.stage}</p>
                            <p>
                              Số lượng:{' '}
                              <strong>{row.value.toLocaleString()}</strong>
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
                endAngle={90 - (360 * funnel.paymentSuccessRate) / 100}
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
                <RadialBar dataKey="rate" background cornerRadius={8} />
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
                              className="fill-foreground text-xl font-bold"
                            >
                              {funnel.paymentSuccessRate}%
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
            <p className="text-[11px] text-muted-foreground">Conversion</p>
            <p className="text-sm font-bold text-emerald-600 tabular-nums">
              {funnel.conversionRate}%
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-2.5">
            <p className="text-[11px] text-muted-foreground">Repeat Buyer</p>
            <p className="text-sm font-bold text-primary tabular-nums">
              {funnel.repeatPurchaseRate}%
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-2.5">
            <p className="text-[11px] text-muted-foreground">
              TG thanh toán TB
            </p>
            <p className="text-sm font-bold tabular-nums">
              {funnel.avgOrderCycleSeconds}s
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
