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
import { toPercentNumber } from '@/lib/format';
import type { EventTrackingReportResponse } from '@/types/analytics';

const FUNNEL_CHART_CONFIG = {
  value: { label: 'Số lượng', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const RADIAL_SUCCESS_CONFIG = {
  rate: { label: 'Thanh toán thành công', color: 'var(--chart-3)' },
} satisfies ChartConfig;

export function AdminEventTrackingFunnelCard({
  funnel,
  summary,
}: {
  funnel: EventTrackingReportResponse['funnel'];
  summary: EventTrackingReportResponse['summary'];
}) {
  const paidRate = toPercentNumber(
    funnel.paidOrdersCount,
    funnel.totalOrdersCreated,
  );
  const conversionRate =
    summary.visitsCount > 0
      ? toPercentNumber(funnel.paidOrdersCount, summary.visitsCount)
      : toPercentNumber(funnel.paidOrdersCount, funnel.totalViews);
  const checkinRate = toPercentNumber(
    funnel.totalCheckedIn,
    summary.totalTicketsSold,
  );

  const funnelChartData = React.useMemo(
    () => [
      {
        stage: 'Lượt xem',
        value: funnel.totalViews,
        rate: 100,
        fill: '#38BDF8',
      },
      {
        stage: 'Chọn vé',
        value: funnel.addToCartCount,
        rate: toPercentNumber(funnel.addToCartCount, funnel.totalViews),
        fill: '#6366F1',
      },
      {
        stage: 'Tạo đơn',
        value: funnel.totalOrdersCreated,
        rate: toPercentNumber(funnel.totalOrdersCreated, funnel.totalViews),
        fill: '#0088FF',
      },
      {
        stage: 'Thanh toán',
        value: funnel.paidOrdersCount,
        rate: toPercentNumber(
          funnel.paidOrdersCount,
          funnel.totalOrdersCreated,
        ),
        fill: '#10B981',
      },
      {
        stage: 'Đã Check-in',
        value: funnel.totalCheckedIn,
        rate: toPercentNumber(funnel.totalCheckedIn, summary.totalTicketsSold),
        fill: '#FF7A3D',
      },
    ],
    [funnel, summary.totalTicketsSold],
  );

  const radialSuccessData = React.useMemo(
    () => [
      {
        name: 'Payment Success',
        rate: paidRate,
        fill: 'var(--color-rate)',
      },
    ],
    [paidRate],
  );

  const trackingTiles = [
    { label: 'Click CTA', value: summary.clickCtaEvents },
    { label: 'Xem sự kiện', value: summary.viewEvents },
    { label: 'Chọn vé', value: summary.addToCartEvents },
    { label: 'Tạo checkout', value: summary.beginCheckoutEvents },
    { label: 'Mua thành công', value: summary.purchaseEvents },
  ];

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">
          Phễu chuyển đổi &amp; Hiệu suất Thanh toán
        </CardTitle>
        <CardDescription>
          Biểu đồ cột ngang 5 bước kết hợp đồng hồ Radial tỷ lệ thanh toán
          thành công của sự kiện.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          {trackingTiles.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-border bg-muted/30 p-2.5 text-center"
            >
              <p className="text-[11px] text-muted-foreground">{item.label}</p>
              <p className="text-sm font-bold text-foreground tabular-nums">
                {item.value.toLocaleString('vi-VN')}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-5">
          <div className="sm:col-span-3">
            <ChartContainer
              config={FUNNEL_CHART_CONFIG}
              className="h-56 w-full aspect-auto"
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
                  width={88}
                />
                <ChartTooltip
                  cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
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
                              <strong>
                                {row.value.toLocaleString('vi-VN')}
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
                <Bar
                  dataKey="value"
                  radius={[0, 6, 6, 0]}
                  minPointSize={(value) => (Number(value ?? 0) > 0 ? 6 : 0)}
                >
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
                endAngle={90 - (360 * paidRate) / 100}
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
                              className="fill-foreground text-xl font-bold tabular-nums"
                            >
                              {paidRate}%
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
              {conversionRate}%
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-2.5">
            <p className="text-[11px] text-muted-foreground">Thanh toán / Đơn</p>
            <p className="text-sm font-bold text-primary tabular-nums">
              {paidRate}%
            </p>
          </div>
          <div className="rounded-lg border border-border bg-muted/30 p-2.5">
            <p className="text-[11px] text-muted-foreground">Tỷ lệ Check-in</p>
            <p className="text-sm font-bold tabular-nums">{checkinRate}%</p>
          </div>
        </div>

        {funnel.viewSource === 'cumulative' ? (
          <p className="text-[11px] text-muted-foreground">
            Đang hiển thị lượt xem tích lũy (events.view_count) do chưa có bản
            ghi VIEW_EVENT trong khoảng thời gian đã chọn.
          </p>
        ) : null}
      </CardContent>
    </Card>
  );
}
