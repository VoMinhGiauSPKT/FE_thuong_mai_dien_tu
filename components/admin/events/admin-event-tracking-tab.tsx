'use client';

import { RefreshCw } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { AdminEventTrackingBreakdownCharts } from '@/components/admin/events/admin-event-tracking-breakdown-charts';
import { AdminEventTrackingFunnelCard } from '@/components/admin/events/admin-event-tracking-funnel-card';
import { AdminEventTrackingSourcesCard } from '@/components/admin/events/admin-event-tracking-sources-card';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { SessionExpiredError } from '@/lib/api';
import { formatCurrencyVnd, formatPercent } from '@/lib/format';
import { analyticsService } from '@/services/analytics.service';
import type { EventTrackingReportResponse } from '@/types/analytics';

type TrackingRangeKey = 'ALL' | '7' | '30' | '90';

const RANGE_OPTIONS: { value: TrackingRangeKey; label: string }[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: '7', label: '7 ngày' },
  { value: '30', label: '30 ngày' },
  { value: '90', label: '90 ngày' },
];

function isRangeKey(value: string): value is TrackingRangeKey {
  return value === 'ALL' || value === '7' || value === '30' || value === '90';
}

export function AdminEventTrackingTab({ eventId }: { eventId: number }) {
  const [range, setRange] = React.useState<TrackingRangeKey>('ALL');
  const [reloadKey, setReloadKey] = React.useState(0);
  const [report, setReport] =
    React.useState<EventTrackingReportResponse | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let ignore = false;
    const days = range === 'ALL' ? undefined : Number(range);

    async function loadReport() {
      setLoading(true);
      setError(null);
      try {
        const data = await analyticsService.getAdminEventTracking(
          eventId,
          days ? { days } : {},
        );
        if (!ignore) {
          setReport(data);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const message =
          err instanceof Error
            ? err.message
            : 'Không thể tải dữ liệu Event Tracking của sự kiện';
        setError(message);
        toast.error(message);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadReport();

    return () => {
      ignore = true;
    };
  }, [eventId, range, reloadKey]);

  const conversionRate = report
    ? formatPercent(report.summary.paidOrdersCount, report.summary.visitsCount)
    : '0.0%';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Event Tracking &amp; Chuyển đổi sự kiện
          </h2>
          <p className="text-xs text-muted-foreground">
            Phân tích lượt truy cập UTM, phễu mua vé, hành vi nhấp CTA và mức độ
            quan tâm từng hạng vé.
          </p>
        </div>

        <ToggleGroup
          variant="outline"
          size="sm"
          spacing={0}
          value={[range]}
          onValueChange={(values) => {
            const next = values[values.length - 1];
            if (next && isRangeKey(next) && next !== range) {
              setRange(next);
            }
          }}
        >
          {RANGE_OPTIONS.map((opt) => (
            <ToggleGroupItem
              key={opt.value}
              value={opt.value}
              className="h-7 px-2.5 text-xs data-pressed:bg-primary data-pressed:text-primary-foreground"
            >
              {opt.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      {loading && !report ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((idx) => (
              <Skeleton key={idx} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
          <div className="grid gap-5 lg:grid-cols-2">
            <Skeleton className="h-72 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
          </div>
        </div>
      ) : error || !report ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <p className="text-sm font-medium text-destructive">
              {error || 'Không có dữ liệu Event Tracking'}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setReloadKey((k) => k + 1)}
            >
              <RefreshCw className="size-4" />
              Thử lại
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div
          className={`space-y-5 transition-opacity ${loading ? 'opacity-65' : 'opacity-100'}`}
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardDescription>Lượt truy cập</CardDescription>
                <CardTitle className="text-2xl font-bold tabular-nums">
                  {report.summary.visitsCount.toLocaleString('vi-VN')}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  {report.summary.viewEvents.toLocaleString('vi-VN')} lượt xem
                  chi tiết
                </p>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardDescription>Đơn đã thanh toán</CardDescription>
                <CardTitle className="text-2xl font-bold tabular-nums">
                  {report.summary.paidOrdersCount.toLocaleString('vi-VN')}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Tổng{' '}
                  {report.summary.totalOrdersCreated.toLocaleString('vi-VN')}{' '}
                  đơn đã tạo
                </p>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardDescription>Doanh thu ghi nhận</CardDescription>
                <CardTitle className="text-2xl font-bold text-emerald-700 tabular-nums">
                  {formatCurrencyVnd(report.summary.paidRevenue)}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  {report.summary.totalTicketsSold.toLocaleString('vi-VN')} vé
                  đã bán
                </p>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardDescription>Tỷ lệ chuyển đổi</CardDescription>
                <CardTitle className="text-2xl font-bold tabular-nums">
                  {conversionRate}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Đã check-in:{' '}
                  {report.summary.totalCheckedIn.toLocaleString('vi-VN')} vé
                </p>
              </CardHeader>
            </Card>
          </div>

          <AdminEventTrackingFunnelCard
            funnel={report.funnel}
            summary={report.summary}
          />

          <AdminEventTrackingSourcesCard
            trafficSources={report.trafficSources}
            totalVisits={report.summary.visitsCount}
          />

          <AdminEventTrackingBreakdownCharts
            clickBreakdown={report.clickBreakdown}
            tierInterest={report.tierInterest}
          />
        </div>
      )}
    </div>
  );
}
