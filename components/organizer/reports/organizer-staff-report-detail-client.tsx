'use client';

import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { StaffReportActivityThread } from '@/components/shared/staff-reports/staff-report-activity-thread';
import { StaffReportPropertiesPanel } from '@/components/shared/staff-reports/staff-report-properties-panel';
import { StaffReportStatusBadge } from '@/components/shared/staff-reports/staff-report-status-badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { SessionExpiredError } from '@/lib/api';
import { MAX_STAFF_REPORT_REPLY_LENGTH } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { staffReportService } from '@/services/staff-report.service';
import type {
  OrganizerTargetReportStatus,
  StaffReportItem,
} from '@/types/staff-report';

export function OrganizerStaffReportDetailClient({
  reportId,
}: {
  reportId: number;
}) {
  const isValidId = Number.isInteger(reportId) && reportId > 0;

  const [report, setReport] = React.useState<StaffReportItem | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã báo cáo không hợp lệ',
  );
  const [organizerNote, setOrganizerNote] = React.useState('');
  const [submittingStatus, setSubmittingStatus] =
    React.useState<OrganizerTargetReportStatus | null>(null);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await staffReportService.getOrganizerReportById(reportId);
        if (!ignore) {
          setReport(data);
          setOrganizerNote(data.organizerNote ?? '');
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error ? err.message : 'Không thể tải chi tiết báo cáo';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadDetail();
    return () => {
      ignore = true;
    };
  }, [reportId, isValidId]);

  async function handleUpdateStatus(targetStatus: OrganizerTargetReportStatus) {
    if (!report) return;
    setSubmittingStatus(targetStatus);
    try {
      const res = await staffReportService.handleOrganizerReport(report.id, {
        status: targetStatus,
        organizerNote: organizerNote.trim() || null,
      });
      toast.success(res.message);
      setReport(res.report);
      setOrganizerNote(res.report.organizerNote ?? '');
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể cập nhật trạng thái báo cáo',
      );
    } finally {
      setSubmittingStatus(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-14 w-full" />
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-96 lg:col-span-8" />
          <Skeleton className="h-72 lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-border bg-card px-6 py-10 text-center">
        <p className="text-sm font-medium text-destructive">
          {error || 'Không tìm thấy báo cáo'}
        </p>
        <Link
          href="/organizer/reports"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <ArrowLeft className="size-4" />
          Quay lại danh sách báo cáo
        </Link>
      </div>
    );
  }

  const isResolved = report.status === 'RESOLVED';
  const busy = submittingStatus !== null;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      {/* Header phẳng tối giản chuẩn Linear / Zendesk */}
      <header className="space-y-2 border-b border-border/70 pb-4">
        <Link
          href="/organizer/reports"
          className={buttonVariants({
            variant: 'ghost',
            size: 'sm',
            className: '-ml-2.5 h-7 text-xs text-muted-foreground hover:text-foreground',
          })}
        >
          <ArrowLeft className="size-3.5" />
          Báo cáo
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Báo cáo #{report.id}
            </h1>
            <StaffReportStatusBadge status={report.status} />
            <span className="text-xs text-muted-foreground">
              · {formatDateTime(report.createdAt)}
            </span>
          </div>
        </div>
      </header>

      {/* Bố cục chuẩn enterprise: Luồng trao đổi (8) + Cột thuộc tính (4) */}
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <StaffReportActivityThread
            report={report}
            replySlot={
              isResolved ? undefined : (
                <div className="overflow-hidden rounded-xl border border-border bg-card shadow-xs">
                  <Textarea
                    id="organizer-report-note"
                    rows={4}
                    value={organizerNote}
                    disabled={busy}
                    maxLength={MAX_STAFF_REPORT_REPLY_LENGTH}
                    onChange={(e) => setOrganizerNote(e.target.value)}
                    placeholder="Viết phản hồi hoặc ghi chú xử lý cho nhân viên (tùy chọn)..."
                    className="min-h-28 resize-y rounded-none border-0 bg-transparent px-4 py-3 text-base shadow-none focus-visible:ring-0 sm:text-sm"
                  />
                  <div className="flex flex-col gap-2.5 border-t border-border/60 bg-muted/25 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                      {organizerNote.length}/{MAX_STAFF_REPORT_REPLY_LENGTH}
                    </span>
                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                      {report.status === 'OPEN' ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busy}
                          onClick={() => void handleUpdateStatus('IN_PROGRESS')}
                          className="w-full sm:w-auto"
                        >
                          {submittingStatus === 'IN_PROGRESS' ? (
                            <Loader2 className="size-3.5 animate-spin" />
                          ) : null}
                          Đang xử lý
                        </Button>
                      ) : null}
                      <Button
                        type="button"
                        size="sm"
                        disabled={busy}
                        onClick={() => void handleUpdateStatus('RESOLVED')}
                        className="w-full sm:w-auto"
                      >
                        {submittingStatus === 'RESOLVED' ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : null}
                        Hoàn thành xử lý
                      </Button>
                    </div>
                  </div>
                </div>
              )
            }
          />
        </div>

        <div className="min-w-0 lg:col-span-4">
          <StaffReportPropertiesPanel
            report={report}
            eventHref={
              report.event ? `/organizer/events/${report.event.id}` : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}
