'use client';

import * as React from 'react';
import { Cell, Label, Pie, PieChart } from 'recharts';
import {
  TRAFFIC_CHART_CONFIG,
  TRAFFIC_SOURCE_META,
} from '@/components/shared/traffic-sources-chart-card';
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
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { formatCompactVnd, formatCurrencyVnd } from '@/lib/format';
import type { EventTrafficSourceAttribution } from '@/types/analytics';

type SourceChartMode = 'visits' | 'revenue';

export function AdminEventTrackingSourcesCard({
  trafficSources,
  totalVisits,
}: {
  trafficSources: EventTrafficSourceAttribution[];
  totalVisits: number;
}) {
  const [sourceMode, setSourceMode] =
    React.useState<SourceChartMode>('visits');

  const sourceChartData = React.useMemo(
    () =>
      trafficSources
        .map((item) => {
          const meta = TRAFFIC_SOURCE_META[item.source] ?? {
            label: item.source,
            color: '#64748B',
          };
          return {
            ...item,
            label: meta.label,
            fill: meta.color,
          };
        })
        .filter((item) =>
          sourceMode === 'visits' ? item.visits > 0 : item.revenue > 0,
        ),
    [trafficSources, sourceMode],
  );

  const totalSourceRevenue = React.useMemo(
    () => trafficSources.reduce((sum, item) => sum + item.revenue, 0),
    [trafficSources],
  );

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="text-base">
          Nguồn truy cập từ Mạng xã hội &amp; UTM
        </CardTitle>
        <CardDescription>
          Tỷ lệ lượt truy cập, số đơn hàng, doanh thu và tỷ lệ chuyển đổi (CR)
          theo từng kênh.
        </CardDescription>
        <CardAction>
          <ToggleGroup
            variant="outline"
            size="sm"
            spacing={0}
            value={[sourceMode]}
            onValueChange={(vals) => {
              const latest = vals[vals.length - 1];
              if (latest === 'visits' || latest === 'revenue') {
                setSourceMode(latest);
              }
            }}
          >
            <ToggleGroupItem
              value="visits"
              className="h-7 px-2.5 text-xs data-pressed:bg-primary data-pressed:text-primary-foreground"
            >
              Lượt truy cập
            </ToggleGroupItem>
            <ToggleGroupItem
              value="revenue"
              className="h-7 px-2.5 text-xs data-pressed:bg-primary data-pressed:text-primary-foreground"
            >
              Doanh thu
            </ToggleGroupItem>
          </ToggleGroup>
        </CardAction>
      </CardHeader>
      <CardContent className="pt-4">
        {trafficSources.length === 0 ? (
          <p className="py-14 text-center text-xs text-muted-foreground">
            Chưa có dữ liệu nguồn truy cập hoặc đơn hàng theo kênh trong khoảng
            thời gian đã chọn.
          </p>
        ) : (
          <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[260px_1fr]">
            {sourceChartData.length > 0 ? (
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
                            | (EventTrafficSourceAttribution & {
                                label: string;
                              })
                            | undefined;
                          if (!row) return null;
                          return (
                            <div className="space-y-1 text-xs">
                              <p className="font-semibold text-foreground">
                                {row.label} (
                                {sourceMode === 'visits'
                                  ? `${row.sharePercent.toFixed(1)}%`
                                  : `${row.revenueSharePercent.toFixed(1)}%`}
                                )
                              </p>
                              <p className="text-muted-foreground">
                                Lượt truy cập:{' '}
                                <strong className="text-foreground">
                                  {row.visits.toLocaleString('vi-VN')} lượt
                                </strong>
                              </p>
                              <p className="text-muted-foreground">
                                Số đơn:{' '}
                                <strong className="text-foreground">
                                  {row.ordersCount.toLocaleString('vi-VN')} đơn
                                </strong>
                              </p>
                              <p className="text-muted-foreground">
                                Doanh thu:{' '}
                                <strong className="text-foreground">
                                  {formatCurrencyVnd(row.revenue)}
                                </strong>
                              </p>
                              <p className="text-muted-foreground">
                                CR:{' '}
                                <strong className="text-emerald-600">
                                  {row.conversionRate.toFixed(1)}%
                                </strong>
                              </p>
                            </div>
                          );
                        }}
                      />
                    }
                  />
                  <Pie
                    data={sourceChartData}
                    dataKey={sourceMode}
                    nameKey="label"
                    innerRadius={62}
                    outerRadius={96}
                    paddingAngle={2}
                  >
                    {sourceChartData.map((item) => (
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
                                className="fill-foreground text-base font-bold tabular-nums"
                              >
                                {sourceMode === 'visits'
                                  ? totalVisits.toLocaleString('vi-VN')
                                  : formatCompactVnd(totalSourceRevenue)}
                              </tspan>
                              <tspan
                                x={viewBox.cx}
                                y={(viewBox.cy ?? 0) + 18}
                                className="fill-muted-foreground text-[11px]"
                              >
                                {sourceMode === 'visits'
                                  ? 'Lượt truy cập'
                                  : 'Doanh thu'}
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
            ) : (
              <div className="mx-auto flex h-60 w-60 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center text-xs text-muted-foreground">
                {sourceMode === 'visits'
                  ? 'Chưa có lượt truy cập UTM trong kỳ lọc.'
                  : 'Chưa có doanh thu theo kênh trong kỳ lọc.'}
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {trafficSources.map((item) => {
                const meta = TRAFFIC_SOURCE_META[item.source] ?? {
                  label: item.source,
                  color: '#64748B',
                };
                return (
                  <div
                    key={item.source}
                    className="space-y-2 rounded-lg border border-border px-3 py-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-3 shrink-0 rounded-xs"
                          style={{ backgroundColor: meta.color }}
                        />
                        <span className="truncate font-medium text-foreground">
                          {meta.label}
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold text-emerald-600 tabular-nums">
                        CR {item.conversionRate.toFixed(1)}%
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 border-t border-border/60 pt-2">
                      <div>
                        <span className="block text-[11px] text-muted-foreground">
                          Truy cập
                        </span>
                        <span className="font-semibold text-foreground tabular-nums">
                          {item.visits.toLocaleString('vi-VN')}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-muted-foreground">
                          Số đơn
                        </span>
                        <span className="font-semibold text-foreground tabular-nums">
                          {item.ordersCount.toLocaleString('vi-VN')}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[11px] text-muted-foreground">
                          Doanh thu
                        </span>
                        <span className="block truncate font-semibold text-foreground tabular-nums">
                          {formatCurrencyVnd(item.revenue)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
