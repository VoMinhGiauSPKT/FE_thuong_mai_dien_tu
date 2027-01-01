'use client';

import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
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
import { DASHBOARD_CHART_COLORS } from '@/lib/constants';
import { toPercentNumber } from '@/lib/format';
import type {
  EventClickBreakdownItem,
  EventTierInterestItem,
} from '@/types/analytics';

const CLICK_ELEMENT_META: Record<
  string,
  { label: string; shortLabel: string }
> = {
  event_card: {
    label: 'Thẻ sự kiện (Trang chủ / Danh sách)',
    shortLabel: 'Thẻ sự kiện',
  },
  hero_banner: {
    label: 'Banner nổi bật (Trang chủ)',
    shortLabel: 'Hero Banner',
  },
  select_ticket_cta: {
    label: 'Nút chọn vé / Đặt vé',
    shortLabel: 'Nút chọn vé',
  },
  hotline_btn: {
    label: 'Nút gọi Hotline hỗ trợ',
    shortLabel: 'Gọi Hotline',
  },
  map_btn: {
    label: 'Nút xem bản đồ địa điểm',
    shortLabel: 'Xem bản đồ',
  },
};

const CLICK_CHART_CONFIG = {
  count: { label: 'Lượt nhấp', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const TIER_CHART_CONFIG = {
  addToCartCount: { label: 'Thêm giỏ', color: 'var(--chart-1)' },
  soldQuantity: { label: 'Đã bán', color: '#10b981' },
} satisfies ChartConfig;

export function AdminEventTrackingBreakdownCharts({
  clickBreakdown,
  tierInterest,
}: {
  clickBreakdown: EventClickBreakdownItem[];
  tierInterest: EventTierInterestItem[];
}) {
  const clickChartData = React.useMemo(() => {
    const totalClicks = clickBreakdown.reduce(
      (sum, item) => sum + item.count,
      0,
    );
    return clickBreakdown.map((item, idx) => {
      const meta = CLICK_ELEMENT_META[item.elementKey] ?? {
        label: item.elementKey,
        shortLabel: item.elementKey,
      };
      return {
        ...item,
        label: meta.label,
        shortLabel: meta.shortLabel,
        share: toPercentNumber(item.count, totalClicks),
        fill: DASHBOARD_CHART_COLORS[idx % DASHBOARD_CHART_COLORS.length],
      };
    });
  }, [clickBreakdown]);

  const tierChartData = React.useMemo(
    () =>
      tierInterest.map((tier) => ({
        ...tier,
        fillRate: toPercentNumber(tier.soldQuantity, tier.totalQuantity),
      })),
    [tierInterest],
  );

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">Click CTA theo vị trí</CardTitle>
          <CardDescription>
            Biểu đồ cột ngang lượt nhấp vào các nút và thẻ của sự kiện.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 pb-3">
          {clickChartData.length === 0 ? (
            <p className="py-16 text-center text-xs text-muted-foreground">
              Chưa có lượt nhấp CTA nào được ghi nhận trong kỳ lọc.
            </p>
          ) : (
            <ChartContainer
              config={CLICK_CHART_CONFIG}
              className="aspect-auto h-64 w-full"
            >
              <BarChart
                data={clickChartData}
                layout="vertical"
                margin={{ top: 8, right: 20, left: 6, bottom: 4 }}
              >
                <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortLabel"
                  tickLine={false}
                  axisLine={false}
                  width={106}
                />
                <ChartTooltip
                  cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
                  content={
                    <ChartTooltipContent
                      hideLabel
                      formatter={(_value, _name, item) => {
                        const row = item.payload as
                          | { label: string; count: number; share: number }
                          | undefined;
                        if (!row) return null;
                        return (
                          <div className="space-y-0.5 text-xs">
                            <p className="font-semibold">{row.label}</p>
                            <p>
                              Lượt nhấp:{' '}
                              <strong>
                                {row.count.toLocaleString('vi-VN')}
                              </strong>
                            </p>
                            <p className="text-muted-foreground">
                              Tỷ trọng: {row.share.toFixed(1)}%
                            </p>
                          </div>
                        );
                      }}
                    />
                  }
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} maxBarSize={28}>
                  {clickChartData.map((entry) => (
                    <Cell key={entry.elementKey} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">
            Mức độ quan tâm theo hạng vé
          </CardTitle>
          <CardDescription>
            So sánh lượt thêm giỏ (Add to Cart) với số vé đã bán từng hạng.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 pb-3">
          {tierChartData.length === 0 ? (
            <p className="py-16 text-center text-xs text-muted-foreground">
              Sự kiện chưa có hạng vé nào.
            </p>
          ) : (
            <ChartContainer
              config={TIER_CHART_CONFIG}
              className="aspect-auto h-64 w-full"
            >
              <BarChart
                data={tierChartData}
                barGap={4}
                barCategoryGap="20%"
                margin={{ top: 12, right: 12, left: 0, bottom: 4 }}
              >
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis
                  dataKey="tierName"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={44}
                  allowDecimals={false}
                />
                <ChartTooltip
                  cursor={{ fill: 'var(--muted)', opacity: 0.45 }}
                  content={
                    <ChartTooltipContent
                      labelFormatter={(label, payload) => {
                        const row = payload?.[0]?.payload as
                          | (EventTierInterestItem & { fillRate: number })
                          | undefined;
                        return (
                          <div className="space-y-0.5">
                            <p className="font-semibold">{String(label)}</p>
                            {row ? (
                              <p className="text-[11px] font-normal text-muted-foreground">
                                Tổng vé:{' '}
                                {row.totalQuantity.toLocaleString('vi-VN')} ·
                                Lấp đầy: {row.fillRate}%
                              </p>
                            ) : null}
                          </div>
                        );
                      }}
                      formatter={(value, name) => {
                        const label =
                          TIER_CHART_CONFIG[
                            name as keyof typeof TIER_CHART_CONFIG
                          ]?.label ?? String(name);
                        return (
                          <div className="flex flex-1 items-center justify-between gap-4">
                            <span className="text-muted-foreground">
                              {label}
                            </span>
                            <span className="font-mono font-semibold tabular-nums">
                              {Number(value ?? 0).toLocaleString('vi-VN')}
                            </span>
                          </div>
                        );
                      }}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  dataKey="addToCartCount"
                  fill="var(--color-addToCartCount)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="soldQuantity"
                  fill="var(--color-soldQuantity)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
