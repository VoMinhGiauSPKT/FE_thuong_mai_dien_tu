'use client';

import { Clock3, ShieldCheck, Ticket } from 'lucide-react';
import { cn } from 'cn';
import { EvidenceImageBox } from '@/components/shared/evidence-image-box';
import { Badge } from '@/components/ui/badge';
import { COMPLAINT_STATUS_DISPLAY } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import type {
  AttendedTierSnapshot,
  ComplaintStatus,
} from '@/types/complaint';

export function ComplaintStatusBadge({
  status,
  pendingLabel,
  className,
}: {
  status: ComplaintStatus;
  pendingLabel?: string;
  className?: string;
}) {
  const display = COMPLAINT_STATUS_DISPLAY[status];
  const label =
    status === 'PENDING' && pendingLabel ? pendingLabel : display.label;

  return (
    <Badge variant="outline" className={cn(display.className, className)}>
      {label}
    </Badge>
  );
}

export function ComplaintTierBadges({
  attendedTiers,
  extraBadges,
}: {
  attendedTiers: AttendedTierSnapshot[];
  extraBadges?: React.ReactNode;
}) {
  if (attendedTiers.length === 0 && !extraBadges) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {attendedTiers.map((tier, idx) => (
        <Badge
          key={`${tier.tierId ?? 'snapshot'}-${tier.tierName}-${idx}`}
          variant="secondary"
        >
          <Ticket className="size-3" />
          {tier.tierName}
        </Badge>
      ))}
      {extraBadges}
    </div>
  );
}

export function ComplaintImageBox({
  imageUrl,
  onRemove,
  disabled = false,
}: {
  imageUrl: string | null | undefined;
  onRemove?: () => void;
  disabled?: boolean;
}) {
  return (
    <EvidenceImageBox
      imageUrl={imageUrl}
      alt="Ảnh minh chứng khiếu nại"
      dialogTitle="Ảnh minh chứng khiếu nại"
      onRemove={onRemove}
      disabled={disabled}
    />
  );
}

export function ComplaintRepliesSection({
  status,
  adminReply = null,
  adminRepliedAt = null,
  showPendingPlaceholder = false,
  isInProgress = false,
}: {
  status?: ComplaintStatus;
  adminReply?: string | null;
  adminRepliedAt?: string | null;
  showPendingPlaceholder?: boolean;
  isInProgress?: boolean;
}) {
  const trimmedReply = adminReply?.trim() ?? '';
  const hasAdminResult = Boolean(trimmedReply);
  const inProgress = status ? status === 'PROCESSING' : isInProgress;
  const isResolved = status === 'RESOLVED';

  if (!hasAdminResult) {
    if (!showPendingPlaceholder) return null;

    const pendingMessage = inProgress
      ? 'Khiếu nại của bạn đã được Quản trị viên tiếp nhận và đang tiến hành xử lý.'
      : isResolved
        ? 'Khiếu nại của bạn đã được Quản trị viên xử lý.'
        : 'Khiếu nại của bạn đã được ghi nhận và đang chờ Quản trị viên kiểm tra.';

    return (
      <div className="flex items-start gap-2.5 rounded-lg border border-dashed border-border bg-muted/25 p-3 text-xs text-muted-foreground">
        <Clock3
          className={cn(
            'mt-0.5 size-4 shrink-0',
            inProgress
              ? 'text-sky-600'
              : isResolved
                ? 'text-emerald-600'
                : 'text-amber-600',
          )}
        />
        <p>{pendingMessage}</p>
      </div>
    );
  }

  if (!isResolved) {
    return (
      <div className="space-y-2 rounded-lg border border-sky-200/80 bg-sky-50/50 p-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <Clock3 className="size-3.5 text-sky-600" />
            Phản hồi tiếp nhận từ Quản trị viên
            {adminRepliedAt ? (
              <span className="font-normal text-muted-foreground">
                · {formatDateTime(adminRepliedAt)}
              </span>
            ) : null}
          </span>
        </div>
        <p className="whitespace-pre-line text-foreground/90">{trimmedReply}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-3.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
          <ShieldCheck className="size-3.5 text-emerald-600" />
          Kết quả xử lý &amp; Phản hồi từ Quản trị viên
          {adminRepliedAt ? (
            <span className="font-normal text-muted-foreground">
              · {formatDateTime(adminRepliedAt)}
            </span>
          ) : null}
        </span>
      </div>
      <p className="whitespace-pre-line text-foreground/90">{trimmedReply}</p>
    </div>
  );
}
