import { CalendarClock, ExternalLink, MapPin } from 'lucide-react';
import Link from 'next/link';
import { StaffReportStatusBadge } from '@/components/shared/staff-reports/staff-report-status-badge';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import { getNameInitials } from '@/lib/string';
import type { StaffReportItem } from '@/types/staff-report';

export function StaffReportPropertiesPanel({
  report,
  eventHref,
}: {
  report: StaffReportItem;
  eventHref?: string;
}) {
  const totalAmount = report.orders.reduce(
    (sum, order) => sum + (order.totalAmount ?? 0),
    0,
  );
  const hasAmounts = report.orders.some((order) => order.totalAmount !== null);

  return (
    <aside className="space-y-5 lg:border-l lg:border-border/70 lg:pl-6">
      <div className="space-y-4">
        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          Thông tin báo cáo
        </p>

        <dl className="space-y-3.5 text-xs">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Trạng thái</dt>
            <dd>
              <StaffReportStatusBadge status={report.status} />
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Mã báo cáo</dt>
            <dd className="font-mono font-medium text-foreground">
              #{report.id}
            </dd>
          </div>

          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Hóa đơn</dt>
            <dd className="font-medium text-foreground tabular-nums">
              {report.orders.length > 0
                ? `${report.orders.length} hóa đơn`
                : 'Không có'}
            </dd>
          </div>

          {hasAmounts ? (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Tổng giá trị</dt>
              <dd className="font-semibold text-foreground tabular-nums">
                {formatCurrencyVnd(totalAmount)}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>

      <div className="space-y-2.5 border-t border-border/60 pt-4">
        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          Sự kiện
        </p>
        <div className="space-y-1.5 text-xs">
          {eventHref && report.event ? (
            <Link
              href={eventHref}
              className="group inline-flex items-start gap-1.5 text-sm font-semibold text-foreground transition-colors hover:text-primary"
            >
              <span className="leading-snug">{report.event.title}</span>
              <ExternalLink className="mt-1 size-3 shrink-0 text-muted-foreground group-hover:text-primary" />
            </Link>
          ) : (
            <p className="text-sm leading-snug font-semibold text-foreground">
              {report.event?.title ?? `Sự kiện #${report.eventId}`}
            </p>
          )}
          {report.event ? (
            <div className="space-y-1 text-muted-foreground">
              <p className="flex items-center gap-1.5">
                <CalendarClock className="size-3.5 shrink-0" />
                <span>{formatDateTime(report.event.startTime)}</span>
              </p>
              <p className="flex items-start gap-1.5">
                <MapPin className="mt-0.5 size-3.5 shrink-0" />
                <span>
                  {report.event.venueName}, {report.event.city}
                </span>
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-border/60 pt-4">
        <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
          Người liên quan
        </p>
        <div className="space-y-3 text-xs">
          <div className="flex items-center gap-2.5">
            <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-semibold text-primary">
              {getNameInitials(report.staff?.fullName, 'NV')}
            </div>
            <div className="min-w-0">
              <p className="truncate font-medium text-foreground">
                {report.staff?.fullName ?? `Nhân viên #${report.staffId}`}
              </p>
              <p className="truncate text-[11px] text-muted-foreground">
                {report.staff?.email ?? 'Người gửi'}
              </p>
            </div>
          </div>

          {report.handler ? (
            <div className="flex items-center gap-2.5">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-semibold text-emerald-700">
                {getNameInitials(report.handler.fullName, 'TC')}
              </div>
              <div className="min-w-0">
                <p className="truncate font-medium text-foreground">
                  {report.handler.fullName}
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  Người xử lý
                  {report.handledAt
                    ? ` · ${formatDateTime(report.handledAt)}`
                    : ''}
                </p>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <div className="space-y-2 border-t border-border/60 pt-4 text-[11px] text-muted-foreground">
        <div className="flex items-center justify-between gap-2">
          <span>Ngày gửi</span>
          <span className="tabular-nums">
            {formatDateTime(report.createdAt)}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span>Cập nhật</span>
          <span className="tabular-nums">
            {formatDateTime(report.updatedAt)}
          </span>
        </div>
      </div>
    </aside>
  );
}
