'use client';

import * as React from 'react';
import { Cell, Label, Pie, PieChart } from 'recharts';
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
import type { TrafficSource, TrafficSourceMetric } from '@/types/dashboard';

export const TRAFFIC_SOURCE_META: Record<
  TrafficSource,
  { label: string; color: string }
> = {
  FACEBOOK: { label: 'Facebook', color: '#1877F2' },
  TIKTOK: { label: 'TikTok', color: '#0F172A' },
  ZALO: { label: 'Zalo', color: '#0068FF' },
  INSTAGRAM: { label: 'Instagram', color: '#E1306C' },
  YOUTUBE: { label: 'YouTube', color: '#EF4444' },
  GOOGLE: { label: 'Google', color: '#10B981' },
  DIRECT: { label: 'Trực tiếp', color: '#64748B' },
  OTHER: { label: 'Nguồn khác', color: '#8B5CF6' },
};

export const TRAFFIC_CHART_CONFIG = Object.fromEntries(
  Object.entries(TRAFFIC_SOURCE_META).map(([key, meta]) => [
    key,
    { label: meta.label, color: meta.color },
  ]),
) satisfies ChartConfig;

interface TrafficSourcesChartCardProps {
  data: TrafficSourceMetric[];
  title?: string;
  description?: string;
  emptyText?: string;
}

export function TrafficSourcesChartCard({
  data,
  title = 'Nguồn truy cập từ Mạng xã hội & UTM',
  description = 'Thống kê số lượt truy cập theo link UTM và nguồn giới thiệu trong khoảng thời gian đã chọn.',
  emptyText = 'Chưa có dữ liệu truy cập từ mạng xã hội trong khoảng thời gian này.',
}: TrafficSourcesChartCardProps) {
  const totalVisits = React.useMemo(
    () => data.reduce((sum, item) => sum + item.visits, 0),
    [data],
  );

  const chartData = React.useMemo(
    () =>
      data.map((item) => {
        const meta = TRAFFIC_SOURCE_META[item.source] ?? {
          label: item.source,
          color: '#64748B',
        };
        return {
          ...item,
          label: meta.label,
          fill: meta.color,
        };
      }),
    [data],
  );

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent className="pt-4">
        {chartData.length === 0 ? (
          <p className="py-14 text-center text-xs text-muted-foreground">
            {emptyText}
          </p>
        ) : (
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[260px_1fr]">
            <ChartContainer
              config={TRAFFIC_CHART_CONFIG}
              className="mx-auto h-60 w-60"
            >
              <PieChart>
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(_value, _name, item) => {
                        const row = item.payload as
                          | (TrafficSourceMetric & { label: string })
                          | undefined;
                        if (!row) return null;
                        return (
                          <div className="space-y-1 text-xs">
                            <p className="font-semibold text-foreground">
                              {row.label} ({row.sharePercent.toFixed(1)}%)
                            </p>
                            <p className="text-muted-foreground">
                              Lượt truy cập:{' '}
                              <strong className="text-foreground">
                                {row.visits.toLocaleString('vi-VN')} lượt
                              </strong>
                            </p>
                          </div>
                        );
                      }}
                    />
                  }
                />
                <Pie
                  data={chartData}
                  dataKey="visits"
                  nameKey="label"
                  innerRadius={62}
                  outerRadius={96}
                  paddingAngle={2}
                >
                  {chartData.map((item) => (
                    <Cell key={item.source} fill={item.fill} />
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
                              className="fill-foreground text-base font-bold"
                            >
                              {totalVisits.toLocaleString('vi-VN')}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy ?? 0) + 18}
                              className="fill-muted-foreground text-[11px]"
                            >
                              Lượt truy cập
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
              {chartData.map((item) => (
                <div
                  key={item.source}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-2.5 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="size-3 shrink-0 rounded-xs"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="truncate font-medium text-foreground">
                      {item.label}
                    </span>
                  </span>

                  <span className="shrink-0 text-right tabular-nums">
                    <span className="block font-semibold text-foreground">
                      {item.visits.toLocaleString('vi-VN')} lượt
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {item.sharePercent.toFixed(1)}%
                    </span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
