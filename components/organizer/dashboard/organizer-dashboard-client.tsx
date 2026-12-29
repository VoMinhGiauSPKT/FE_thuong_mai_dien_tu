'use client';

import { ArrowUpRight, Filter, X } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { OrganizerDashboardKpiCards } from '@/components/organizer/dashboard/organizer-dashboard-kpi-cards';
import { OrganizerFunnelEventsSection } from '@/components/organizer/dashboard/organizer-funnel-events-section';
import { OrganizerRevenueCheckinCharts } from '@/components/organizer/dashboard/organizer-revenue-checkin-charts';
import { OrganizerTierCharts } from '@/components/organizer/dashboard/organizer-tier-charts';
import { DashboardDaysToggle } from '@/components/shared/dashboard-days-toggle';
import { buttonVariants } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { dashboardService } from '@/services/dashboard.service';
import type {
  DashboardDays,
  OrganizerDashboardOverview,
} from '@/types/dashboard';

export function OrganizerDashboardClient() {
  const [days, setDays] = React.useState<DashboardDays>(30);
  const [selectedEventId, setSelectedEventId] = React.useState<string>('ALL');
  const [overview, setOverview] =
    React.useState<OrganizerDashboardOverview | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let ignore = false;

    async function loadOverview() {
      setLoading(true);
      try {
        const data = await dashboardService.getOrganizerOverview({
          days,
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
  }, [days, selectedEventId]);

  const eventsList = overview?.eventsList ?? overview?.eventsTable ?? [];
  const selectedEventLabel =
    selectedEventId === 'ALL'
      ? 'Tất cả sự kiện'
      : (eventsList.find((ev) => String(ev.id) === selectedEventId)?.title ??
        'Tất cả sự kiện');

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Tổng quan Doanh thu
          </h1>
          <p className="text-xs text-muted-foreground">
            Theo dõi doanh thu, tỷ lệ lấp đầy hạng vé và tiến độ check-in theo
            thời gian thực.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={selectedEventId}
            onValueChange={(val) => setSelectedEventId(val ?? 'ALL')}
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

          <DashboardDaysToggle value={days} onChange={setDays} />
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
              onClick={() => setSelectedEventId('ALL')}
              className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
            >
              Gỡ lọc
              <X className="size-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {loading || !overview ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : (
        <>
          <OrganizerDashboardKpiCards
            days={overview.days}
            kpis={overview.kpis}
          />

          <OrganizerRevenueCheckinCharts
            revenueChart={overview.revenueChart}
            kpis={overview.kpis}
          />

          <OrganizerTierCharts tierBreakdown={overview.tierBreakdown} />

          <OrganizerFunnelEventsSection
            funnel={overview.funnel}
            eventsTable={overview.eventsTable}
            selectedEventId={selectedEventId}
            onToggleEvent={(evId) =>
              setSelectedEventId((prev) => (prev === evId ? 'ALL' : evId))
            }
          />
        </>
      )}
    </div>
  );
}
