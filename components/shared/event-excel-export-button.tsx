'use client';

import { Download, Loader2 } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { SessionExpiredError } from '@/lib/api';
import { exportEventDetailExcel } from '@/lib/dashboard-excel';
import { analyticsService } from '@/services/analytics.service';
import { dashboardService } from '@/services/dashboard.service';
import { ordersService } from '@/services/orders.service';
import { ticketsService } from '@/services/tickets.service';
import type { EventTrackingReportResponse } from '@/types/analytics';
import type { TrafficSourceMetric } from '@/types/dashboard';
import type { EventItem } from '@/types/event';
import type { Order, OrganizerEventOrdersSummary } from '@/types/order';

const EXPORT_ORDERS_PER_PAGE = 100;
const EXPORT_MAX_ORDER_PAGES = 20;

async function fetchAllEventOrders(
  eventId: number,
  mode: 'admin' | 'organizer',
): Promise<{
  orders: Order[];
  summary: OrganizerEventOrdersSummary | null;
}> {
  const firstPage =
    mode === 'organizer'
      ? await ordersService.getOrganizerEventOrders(eventId, {
          page: 1,
          perPage: EXPORT_ORDERS_PER_PAGE,
        })
      : await ordersService.getAdminOrders({
          eventId,
          page: 1,
          perPage: EXPORT_ORDERS_PER_PAGE,
        });

  const allOrders: Order[] = [...firstPage.data];
  const totalPages = Math.min(firstPage.meta.pageCount, EXPORT_MAX_ORDER_PAGES);

  for (let page = 2; page <= totalPages; page++) {
    const nextPage =
      mode === 'organizer'
        ? await ordersService.getOrganizerEventOrders(eventId, {
            page,
            perPage: EXPORT_ORDERS_PER_PAGE,
          })
        : await ordersService.getAdminOrders({
            eventId,
            page,
            perPage: EXPORT_ORDERS_PER_PAGE,
          });
    allOrders.push(...nextPage.data);
  }

  return {
    orders: allOrders,
    summary: firstPage.summary ?? null,
  };
}

export function EventExcelExportButton({
  event,
  mode,
}: {
  event: EventItem;
  mode: 'admin' | 'organizer';
}) {
  const [exporting, setExporting] = React.useState(false);

  if (event.status === 'PENDING_APPROVAL' || event.status === 'REJECTED') {
    return null;
  }

  async function handleExport() {
    if (exporting) return;
    setExporting(true);

    try {
      const [ticketsRes, ordersRes, analyticsRes] = await Promise.all([
        mode === 'admin'
          ? ticketsService.getAdminEventTickets(event.id)
          : ticketsService.getOrganizerTickets(event.id),
        fetchAllEventOrders(event.id, mode),
        mode === 'admin'
          ? analyticsService
              .getAdminEventTracking(event.id)
              .catch(() => null)
          : dashboardService
              .getOrganizerOverview({ eventId: event.id, days: 90 })
              .catch(() => null),
      ]);

      let trackingReport: EventTrackingReportResponse | null = null;
      let trafficSources: TrafficSourceMetric[] = [];

      if (mode === 'admin' && analyticsRes && 'funnel' in analyticsRes) {
        trackingReport = analyticsRes as EventTrackingReportResponse;
      } else if (
        mode === 'organizer' &&
        analyticsRes &&
        'trafficSources' in analyticsRes
      ) {
        trafficSources = analyticsRes.trafficSources ?? [];
      }

      await exportEventDetailExcel({
        event,
        ticketTiers: ticketsRes.ticketTiers ?? [],
        orders: ordersRes.orders,
        ordersSummary: ordersRes.summary,
        trackingReport,
        trafficSources,
        mode,
      });

      toast.success('Đã xuất báo cáo Excel cho sự kiện');
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể xuất file Excel',
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={exporting}
      onClick={() => void handleExport()}
    >
      {exporting ? (
        <Loader2 className="size-4 animate-spin" />
      ) : (
        <Download className="size-4" />
      )}
      {exporting ? 'Đang xuất...' : 'Xuất Excel'}
    </Button>
  );
}
