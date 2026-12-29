'use client';

import { cn } from 'cn';
import { Clock3, Loader2, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { SessionExpiredError } from '@/lib/api';
import { MAX_COMPLAINT_REPLY_LENGTH } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { complaintsService } from '@/services/complaints.service';
import type {
  AdminComplaint,
  AdminComplaintHandleMode,
  AdminHandleStatus,
} from '@/types/complaint';

function AdminResolvedSummaryCard({ complaint }: { complaint: AdminComplaint }) {
  return (
    <Card>
      <CardHeader className="border-b border-border/60 pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="size-4 text-emerald-600" />
          Thông tin đã xử lý
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {complaint.intakeReply ? (
          <div className="space-y-1.5 rounded-lg border border-sky-200/80 bg-sky-50/50 p-3 text-xs">
            <p className="font-medium text-foreground">
              Phản hồi tiếp nhận trước đó
              {complaint.intakeRepliedAt ? (
                <span className="ml-1.5 font-normal text-muted-foreground">
                  · {formatDateTime(complaint.intakeRepliedAt)}
                </span>
              ) : null}
            </p>
            <p className="whitespace-pre-line text-foreground/90">
              {complaint.intakeReply}
            </p>
          </div>
        ) : null}

        <div className="space-y-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-3 text-xs">
          <p className="font-medium text-foreground">
            Phản hồi kết quả
            {complaint.adminRepliedAt ? (
              <span className="ml-1.5 font-normal text-muted-foreground">
                · {formatDateTime(complaint.adminRepliedAt)}
              </span>
            ) : null}
          </p>
          <p className="whitespace-pre-line text-foreground/90">
            {complaint.adminReply || '—'}
          </p>
        </div>

        <div className="flex justify-end border-t border-border/60 pt-4">
          <Link
            href="/admin/complaints"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-8 border-border bg-white px-2.5 text-xs whitespace-nowrap hover:bg-muted',
            )}
          >
            Quay lại
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminHandleComplaintForm({
  complaint,
  mode,
  onUpdated,
}: {
  complaint: AdminComplaint;
  mode: AdminComplaintHandleMode;
  onUpdated: (nextComplaint: AdminComplaint) => void;
}) {
  const showResolveLayout =
    mode === 'resolve' || complaint.status === 'PROCESSING';
  const canIntake = complaint.status === 'PENDING' && mode === 'detail';

  const [adminReply, setAdminReply] = React.useState('');
  const [submittingStatus, setSubmittingStatus] =
    React.useState<AdminHandleStatus | null>(null);

  if (complaint.status === 'RESOLVED') {
    return <AdminResolvedSummaryCard complaint={complaint} />;
  }

  const busy = submittingStatus !== null;

  const previousIntakeReply =
    complaint.intakeReply ??
    (complaint.status === 'PROCESSING' ? complaint.adminReply : null);
  const previousIntakeTime =
    complaint.intakeRepliedAt ??
    (complaint.status === 'PROCESSING' ? complaint.adminRepliedAt : null);

  async function submitWithStatus(targetStatus: AdminHandleStatus) {
    const trimmedReply = adminReply.trim();

    if (targetStatus === 'RESOLVED' && !trimmedReply) {
      toast.error('Vui lòng nhập nội dung phản hồi kết quả');
      return;
    }

    setSubmittingStatus(targetStatus);
    try {
      const res = await complaintsService.handleAdminComplaint(complaint.id, {
        status: targetStatus,
        adminReply: trimmedReply || null,
      });
      toast.success(res.message);
      onUpdated(res.complaint);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể cập nhật xử lý khiếu nại',
      );
    } finally {
      setSubmittingStatus(null);
    }
  }

  return (
    <Card className={showResolveLayout ? undefined : 'h-full'}>
      <CardHeader className="border-b border-border/60 pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="size-4 text-primary" />
          {showResolveLayout
            ? 'Phản hồi kết quả xử lý'
            : 'Phản hồi đơn khiếu nại'}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        {showResolveLayout ? (
          <div className="space-y-1.5 rounded-lg border border-sky-200/80 bg-sky-50/50 p-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Clock3 className="size-3.5 text-sky-600" />
                Phản hồi tiếp nhận trước đó
              </span>
              {previousIntakeTime ? (
                <span className="text-muted-foreground">
                  {formatDateTime(previousIntakeTime)}
                </span>
              ) : null}
            </div>
            {previousIntakeReply ? (
              <p className="whitespace-pre-line text-foreground/90">
                {previousIntakeReply}
              </p>
            ) : (
              <p className="text-muted-foreground">
                Chưa có phản hồi tiếp nhận trước đó.
              </p>
            )}
          </div>
        ) : null}

        <div
          className={
            showResolveLayout ? 'space-y-1.5' : 'flex flex-1 flex-col gap-1.5'
          }
        >
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="admin-complaint-reply">
              {showResolveLayout
                ? 'Phản hồi kết quả'
                : 'Phản hồi đơn khiếu nại'}
              {showResolveLayout ? (
                <span className="ml-1 text-destructive">*</span>
              ) : null}
            </Label>
            <span className="text-xs text-muted-foreground">
              {adminReply.length}/{MAX_COMPLAINT_REPLY_LENGTH}
            </span>
          </div>
          <Textarea
            id="admin-complaint-reply"
            rows={showResolveLayout ? 4 : 10}
            value={adminReply}
            disabled={busy}
            maxLength={MAX_COMPLAINT_REPLY_LENGTH}
            className={
              showResolveLayout
                ? 'min-h-28 [field-sizing:fixed] resize-y'
                : 'min-h-60 flex-1 [field-sizing:fixed] resize-y'
            }
            onChange={(e) => setAdminReply(e.target.value)}
            placeholder={
              showResolveLayout
                ? 'Ví dụ: Đã phối hợp cùng BTC xác nhận và hoàn tiền về tài khoản...'
                : 'Ví dụ: Đã tiếp nhận khiếu nại đang xử lý, hoặc nhập thẳng kết quả nếu chốt luôn...'
            }
          />
        </div>

        <div className="mt-auto flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-end">
          <Link
            href="/admin/complaints"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-8 w-full border-border bg-white px-2.5 text-xs whitespace-nowrap hover:bg-muted sm:w-auto',
            )}
          >
            Quay lại
          </Link>

          {canIntake ? (
            <Button
              type="button"
              variant="default"
              className="h-8 w-full px-2.5 text-xs whitespace-nowrap sm:w-auto"
              disabled={busy}
              onClick={() => void submitWithStatus('PROCESSING')}
            >
              {submittingStatus === 'PROCESSING' ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : null}
              Lưu tiếp nhận xử lý
            </Button>
          ) : null}

          <Button
            type="button"
            variant="default"
            className="h-8 w-full px-2.5 text-xs whitespace-nowrap sm:w-auto"
            disabled={busy}
            onClick={() => void submitWithStatus('RESOLVED')}
          >
            {submittingStatus === 'RESOLVED' ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : null}
            Chốt hoàn thành xử lý
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
