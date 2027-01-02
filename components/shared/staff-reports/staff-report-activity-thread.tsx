import { cn } from 'cn';
import { Clock3, UserRound } from 'lucide-react';
import type * as React from 'react';
import { EvidenceImageBox } from '@/components/shared/evidence-image-box';
import { StaffReportInvoiceTable } from '@/components/shared/staff-reports/staff-report-invoice-table';
import { StaffReportStatusBadge } from '@/components/shared/staff-reports/staff-report-status-badge';
import { formatDateTime } from '@/lib/format';
import { getNameInitials } from '@/lib/string';
import type { StaffReportItem } from '@/types/staff-report';

export function StaffReportActivityThread({
  report,
  replySlot,
}: {
  report: StaffReportItem;
  replySlot?: React.ReactNode;
}) {
  const isResolved = report.status === 'RESOLVED';
  const isInProgress = report.status === 'IN_PROGRESS';
  const hasOrganizerReply = isResolved || isInProgress;

  return (
    <div className="space-y-0">
      <div className="flex gap-3 sm:gap-3.5">
        <div className="flex flex-col items-center">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
            {getNameInitials(report.staff?.fullName, 'NV')}
          </div>
          <div className="my-2 w-px flex-1 bg-border/80" />
        </div>

        <div className="min-w-0 flex-1 space-y-4 pb-6">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 pt-1">
            <span className="text-sm font-semibold text-foreground">
              {report.staff?.fullName ?? `Nhân viên #${report.staffId}`}
            </span>
            <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
              Nhân viên
            </span>
            <span className="text-xs text-muted-foreground">
              đã gửi báo cáo · {formatDateTime(report.createdAt)}
            </span>
          </div>

          <div className="text-sm leading-relaxed whitespace-pre-line text-foreground">
            {report.note}
          </div>

          {report.imageUrl ? (
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Tệp đính kèm (1)
              </p>
              <EvidenceImageBox
                imageUrl={report.imageUrl}
                alt="Ảnh đính kèm báo cáo"
                dialogTitle="Ảnh đính kèm báo cáo"
              />
            </div>
          ) : null}

          <div className="space-y-2">
            <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              Hóa đơn liên quan ({report.orders.length})
            </p>
            <StaffReportInvoiceTable orders={report.orders} />
          </div>
        </div>
      </div>

      {hasOrganizerReply ? (
        <div className="flex gap-3 sm:gap-3.5">
          <div className="flex flex-col items-center">
            <div
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold',
                isResolved
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-sky-100 text-sky-700',
              )}
            >
              {getNameInitials(report.handler?.fullName, 'TC')}
            </div>
            {replySlot ? <div className="my-2 w-px flex-1 bg-border/80" /> : null}
          </div>

          <div
            className={cn('min-w-0 flex-1 space-y-2', replySlot ? 'pb-6' : '')}
          >
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-1">
              <span className="text-sm font-semibold text-foreground">
                {report.handler?.fullName ?? 'Nhà tổ chức'}
              </span>
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                Nhà tổ chức
              </span>
              <StaffReportStatusBadge status={report.status} />
              {report.handledAt ? (
                <span className="text-xs text-muted-foreground">
                  {formatDateTime(report.handledAt)}
                </span>
              ) : null}
            </div>

            <div
              className={cn(
                'border-l-2 py-1 pl-3.5 text-sm leading-relaxed whitespace-pre-line text-foreground',
                isResolved ? 'border-emerald-500' : 'border-sky-500',
              )}
            >
              {report.organizerNote?.trim() ||
                (isResolved
                  ? 'Đã đánh dấu hoàn thành xử lý báo cáo.'
                  : 'Đã tiếp nhận và đang kiểm tra thông tin.')}
            </div>
          </div>
        </div>
      ) : null}

      {replySlot ? (
        <div className="flex gap-3 sm:gap-3.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <UserRound className="size-4" />
          </div>
          <div className="min-w-0 flex-1">{replySlot}</div>
        </div>
      ) : !hasOrganizerReply ? (
        <div className="flex items-center gap-3 pt-1 text-xs text-muted-foreground">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-full border border-dashed border-border bg-muted/20">
            <Clock3 className="size-3.5 text-amber-600" />
          </div>
          <span>Đang chờ Nhà tổ chức kiểm tra và phản hồi...</span>
        </div>
      ) : null}
    </div>
  );
}
