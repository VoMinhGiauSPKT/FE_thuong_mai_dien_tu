'use client';

import { ArrowUpRight, Download, Filter, Loader2, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { OrganizerDashboardKpiCards } from '@/components/organizer/dashboard/organizer-dashboard-kpi-cards';
import { OrganizerFunnelEventsSection } from '@/components/organizer/dashboard/organizer-funnel-events-section';
import { OrganizerRevenueCheckinCharts } from '@/components/organizer/dashboard/organizer-revenue-checkin-charts';
import { DashboardDatePicker } from '@/components/shared/dashboard-date-picker';
import { TrafficSourcesChartCard } from '@/components/shared/traffic-sources-chart-card';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import {
  getPresetDateRange,
  isValidPreset,
  parseDateKey,
} from '@/lib/dashboard-date';
import { exportOrganizerDashboardExcel } from '@/lib/dashboard-excel';
import { dashboardService } from '@/services/dashboard.service';
import type {
  DatePreset,
  OrganizerDashboardOverview,
} from '@/types/dashboard';

export function OrganizerDashboardClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlPreset = searchParams.get('preset');
  const urlFrom = searchParams.get('from');
  const urlTo = searchParams.get('to');
  const urlEventId = searchParams.get('eventId');
  const selectedEventId = urlEventId && /^\d+$/.test(urlEventId) ? urlEventId : 'ALL';

  const hasValidCustomRange = Boolean(
    parseDateKey(urlFrom) && parseDateKey(urlTo),
  );
  const preset: DatePreset = isValidPreset(urlPreset)
    ? urlPreset
    : hasValidCustomRange
      ? 'custom'
      : '30d';

  const defaultRange = React.useMemo(
    () => getPresetDateRange(preset === 'custom' ? '30d' : preset),
    [preset],
  );
  const from =
    preset === 'custom' && hasValidCustomRange && urlFrom
      ? urlFrom
      : defaultRange.from;
  const to =
    preset === 'custom' && hasValidCustomRange && urlTo
      ? urlTo
      : defaultRange.to;

  const [overview, setOverview] =
    React.useState<OrganizerDashboardOverview | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [exporting, setExporting] = React.useState(false);

  const updateUrlParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === 'ALL') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  React.useEffect(() => {
    let ignore = false;

    async function loadOverview() {
      setLoading(true);
      try {
        const data = await dashboardService.getOrganizerOverview({
          from,
          to,
          eventId:
            selectedEventId === 'ALL' ? undefined : Number(selectedEventId),
        });
        if (!ignore) setOverview(data);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải dữ liệu thống kê Nhà tổ chức',
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadOverview();
    return () => {
      ignore = true;
    };
  }, [from, to, selectedEventId]);

  const eventsList = overview?.eventsList ?? overview?.eventsTable ?? [];
  const selectedEventLabel =
    selectedEventId === 'ALL'
      ? 'Tất cả sự kiện'
      : (eventsList.find((ev) => String(ev.id) === selectedEventId)?.title ??
        'Tất cả sự kiện');

  const handleExportExcel = React.useCallback(async () => {
    if (!overview || exporting) return;
    setExporting(true);
    try {
      await exportOrganizerDashboardExcel(overview, {
        selectedEventLabel,
      });
      toast.success('Đã xuất báo cáo Excel');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể xuất file Excel',
      );
    } finally {
      setExporting(false);
    }
  }, [overview, exporting, selectedEventLabel]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tổng quan Doanh thu
          </h1>
          <p className="text-xs text-muted-foreground">
            Theo dõi doanh thu, tiến độ check-in và phễu chuyển đổi sự kiện của
            bạn.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DashboardDatePicker
            preset={preset}
            from={from}
            to={to}
            onSelectPreset={(nextPreset) => {
              const range = getPresetDateRange(nextPreset);
              updateUrlParams({
                preset: nextPreset,
                from: range.from,
                to: range.to,
              });
            }}
            onApplyCustomRange={(nextFrom, nextTo) => {
              updateUrlParams({
                preset: 'custom',
                from: nextFrom,
                to: nextTo,
              });
            }}
          />

          <Select
            value={selectedEventId}
            onValueChange={(val) =>
              updateUrlParams({ eventId: !val || val === 'ALL' ? null : val })
            }
          >
            <SelectTrigger className="h-9 w-56 bg-card">
              <SelectValue>{selectedEventLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả sự kiện</SelectItem>
              {eventsList.map((ev) => (
                <SelectItem key={ev.id} value={String(ev.id)}>
                  {ev.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!overview || loading || exporting}
            onClick={() => void handleExportExcel()}
            className="h-9 bg-card"
          >
            {exporting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            {exporting ? 'Đang xuất...' : 'Xuất Excel'}
          </Button>
        </div>
      </div>

      {selectedEventId !== 'ALL' ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-primary/20 bg-accent/60 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
            <Filter className="size-3.5" />
            Đang lọc theo sự kiện: {selectedEventLabel}
          </span>
          <div className="flex items-center gap-2">
            <Link
              href={`/organizer/events/${selectedEventId}`}
              className={buttonVariants({
                variant: 'outline',
                size: 'xs',
                className: 'gap-1 bg-card',
              })}
            >
              Mở quản lý sự kiện
              <ArrowUpRight className="size-3" />
            </Link>
            <button
              type="button"
              onClick={() => updateUrlParams({ eventId: null })}
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
            >
              Gỡ lọc
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {!overview && loading ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      ) : overview ? (
        <div
          className={`space-y-5 transition-opacity ${loading ? 'opacity-65' : 'opacity-100'}`}
        >
          <OrganizerDashboardKpiCards
            kpis={overview.kpis}
            comparison={overview.comparison}
          />

          <OrganizerRevenueCheckinCharts
            revenueChart={overview.revenueChart}
            bucketUnit={overview.dateRange.bucketUnit}
            kpis={overview.kpis}
          />

          <TrafficSourcesChartCard
            data={overview.trafficSources ?? []}
            title="Nguồn truy cập sự kiện từ Mạng xã hội & UTM"
            description="Số lượt người dùng bấm vào trang sự kiện của bạn từ Facebook, TikTok, Zalo, Instagram, YouTube..."
            emptyText="Chưa có lượt truy cập có nguồn cho sự kiện trong khoảng thời gian này. Hãy dùng nút Link UTM trong trang chi tiết sự kiện để chia sẻ."
          />

          <OrganizerFunnelEventsSection
            funnel={overview.funnel}
            eventsTable={overview.eventsTable}
            selectedEventId={selectedEventId}
            onToggleEvent={(evId) =>
              updateUrlParams({
                eventId: selectedEventId === evId ? null : evId,
              })
            }
          />
        </div>
      ) : null}
    </div>
  );
}
