'use client';

import { ArrowLeft, Loader2, Pencil, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { StaffReportActivityThread } from '@/components/shared/staff-reports/staff-report-activity-thread';
import { StaffReportPropertiesPanel } from '@/components/shared/staff-reports/staff-report-properties-panel';
import { StaffReportStatusBadge } from '@/components/shared/staff-reports/staff-report-status-badge';
import { StaffReportForm } from '@/components/staff/reports/staff-report-form';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { staffReportService } from '@/services/staff-report.service';
import type { StaffReportItem } from '@/types/staff-report';

export function StaffReportDetailClient({ reportId }: { reportId: number }) {
  const router = useRouter();
  const isValidId = Number.isInteger(reportId) && reportId > 0;

  const [report, setReport] = React.useState<StaffReportItem | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã báo cáo không hợp lệ',
  );
  const [isEditing, setIsEditing] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await staffReportService.getMyReportById(reportId);
        if (!ignore) setReport(data);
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

  async function handleDelete() {
    if (!report) return;
    if (!window.confirm('Bạn có chắc muốn xóa báo cáo này?')) return;
    setDeleting(true);
    try {
      const res = await staffReportService.deleteMyReport(report.id);
      toast.success(res.message);
      router.push('/staff/reports');
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Không thể xóa báo cáo');
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6">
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
      <div className="mx-auto max-w-md px-4 py-12">
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border bg-card px-6 py-10 text-center">
          <p className="text-sm font-medium text-destructive">
            {error || 'Không tìm thấy báo cáo'}
          </p>
          <Link
            href="/staff/reports"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <ArrowLeft className="size-4" />
            Quay lại danh sách
          </Link>
        </div>
      </div>
    );
  }

  const canModify = report.status === 'OPEN';

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-6">
      <header className="space-y-2 border-b border-border/70 pb-4">
        <Link
          href="/staff/reports"
          className={buttonVariants({
            variant: 'ghost',
            size: 'sm',
            className:
              '-ml-2.5 h-7 text-xs text-muted-foreground hover:text-foreground',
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

          {canModify && !isEditing ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deleting}
                onClick={() => setIsEditing(true)}
              >
                <Pencil className="size-3.5" />
                Chỉnh sửa
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={deleting}
                onClick={() => void handleDelete()}
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                {deleting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Trash2 className="size-3.5" />
                )}
                Xóa
              </Button>
            </div>
          ) : null}
        </div>
      </header>

      {isEditing ? (
        <StaffReportForm
          existingReport={report}
          onCancel={() => setIsEditing(false)}
          onSaved={(updated) => {
            setReport(updated);
            setIsEditing(false);
          }}
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            <StaffReportActivityThread report={report} />
          </div>

          <div className="min-w-0 lg:col-span-4">
            <StaffReportPropertiesPanel report={report} />
          </div>
        </div>
      )}
    </div>
  );
}
