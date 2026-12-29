'use client';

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
import { DASHBOARD_CHART_COLORS } from '@/lib/constants';
import { formatCurrencyVnd } from '@/lib/format';
import type { OrganizerDashboardOverview } from '@/types/dashboard';

const OCCUPANCY_CHART_CONFIG = {
  occupancyRate: { label: 'Tỷ lệ lấp đầy (%)', color: 'var(--chart-3)' },
} satisfies ChartConfig;

export function OrganizerTierCharts({
  tierBreakdown,
}: {
  tierBreakdown: OrganizerDashboardOverview['tierBreakdown'];
}) {
  const totalTierSold = React.useMemo(
    () => tierBreakdown.reduce((sum, item) => sum + item.soldQuantity, 0),
    [tierBreakdown],
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">
            Tỷ trọng vé bán theo hạng vé
          </CardTitle>
          <CardDescription>
            Di chuột để xem đồng thời số vé bán, tỷ lệ lấp đầy và doanh thu
            từng hạng vé.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          {tierBreakdown.length === 0 ? (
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
                  data={tierBreakdown}
                  dataKey="soldQuantity"
                  nameKey="tierName"
                  innerRadius={56}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {tierBreakdown.map((item, idx) => (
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
          {tierBreakdown.length === 0 ? (
            <p className="py-16 text-center text-xs text-muted-foreground">
              Chưa có dữ liệu hạng vé.
            </p>
          ) : (
            <ChartContainer
              config={OCCUPANCY_CHART_CONFIG}
              className="h-64 w-full"
            >
              <BarChart
                data={tierBreakdown.slice(0, 6)}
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
                              Lấp đầy: <strong>{row.occupancyRate}%</strong> (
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
  );
}
