'use client';

import { cn } from 'cn';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts';
import { EventStatusBadge } from '@/components/shared/event-status-badge';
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatCurrencyVnd } from '@/lib/format';
import type { OrganizerDashboardOverview } from '@/types/dashboard';
import type { EventStatus } from '@/types/event';

const FUNNEL_CHART_CONFIG = {
  value: { label: 'Số lượng', color: 'var(--chart-1)' },
} satisfies ChartConfig;

export function OrganizerFunnelEventsSection({
  funnel,
  eventsTable,
  selectedEventId,
  onToggleEvent,
}: {
  funnel: OrganizerDashboardOverview['funnel'];
  eventsTable: OrganizerDashboardOverview['eventsTable'];
  selectedEventId: string;
  onToggleEvent: (eventId: string) => void;
}) {
  const funnelData = React.useMemo(
    () => [
      { stage: 'Lượt xem', value: funnel.totalViews, fill: '#4F46E5' },
      {
        stage: 'Tạo đơn',
        value: funnel.totalOrdersCreated,
        fill: '#3B82F6',
      },
      { stage: 'Thanh toán', value: funnel.paidOrdersCount, fill: '#059669' },
    ],
    [funnel],
  );

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">Phễu chuyển đổi</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <ChartContainer
            config={FUNNEL_CHART_CONFIG}
            className="h-52 w-full aspect-auto"
          >
            <BarChart
              data={funnelData}
              layout="vertical"
              margin={{ left: 6, right: 20 }}
            >
              <CartesianGrid horizontal={false} strokeDasharray="3 3" />
              <XAxis type="number" hide />
              <YAxis
                type="category"
                dataKey="stage"
                tickLine={false}
                axisLine={false}
                width={86}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={36}>
                {funnelData.map((entry) => (
                  <Cell key={entry.stage} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>

          <div className="grid grid-cols-1 gap-3 text-center sm:grid-cols-2">
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-xs text-muted-foreground">Conversion Rate</p>
              <p className="mt-0.5 text-lg font-bold text-emerald-600 tabular-nums">
                {funnel.conversionRate}%
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/30 p-3">
              <p className="text-xs text-muted-foreground">Abandonment Rate</p>
              <p className="mt-0.5 text-lg font-bold text-amber-600 tabular-nums">
                {funnel.abandonmentRate}%
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">Tiến độ từng sự kiện</CardTitle>
          <CardDescription>
            Bấm vào dòng để lọc chéo biểu đồ, hoặc bấm mũi tên để xem chi tiết
            sự kiện.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          {eventsTable.length === 0 ? (
            <p className="py-12 text-center text-xs text-muted-foreground">
              Bạn chưa có sự kiện nào.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Sự kiện</TableHead>
                    <TableHead className="text-right">Đã bán</TableHead>
                    <TableHead className="text-right">Check-in</TableHead>
                    <TableHead className="text-right">Doanh thu</TableHead>
                    <TableHead className="text-right">Thực nhận</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {eventsTable.map((ev) => {
                    const isSelected = selectedEventId === String(ev.id);
                    return (
                      <TableRow
                        key={ev.id}
                        onClick={() => onToggleEvent(String(ev.id))}
                        className={cn(
                          'cursor-pointer transition-colors hover:bg-muted/60',
                          isSelected && 'bg-accent/70',
                        )}
                      >
                        <TableCell className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <p className="max-w-72 truncate font-medium">
                              {ev.title}
                            </p>
                            <Link
                              href={`/organizer/events/${ev.id}`}
                              aria-label={`Xem chi tiết ${ev.title}`}
                              onClick={(e) => e.stopPropagation()}
                              className="text-muted-foreground hover:text-primary"
                            >
                              <ArrowUpRight className="size-3.5" />
                            </Link>
                          </div>
                          <EventStatusBadge status={ev.status as EventStatus} />
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {ev.soldQuantity}/{ev.totalQuantity}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {ev.checkedInCount}
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrencyVnd(ev.revenue)}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-primary tabular-nums">
                          {formatCurrencyVnd(ev.netPayout)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
