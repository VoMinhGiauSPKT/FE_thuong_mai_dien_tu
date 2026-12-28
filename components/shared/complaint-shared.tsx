'use client';

import { Building2, Clock3, ShieldCheck, Ticket, X, ZoomIn } from 'lucide-react';
import * as React from 'react';
import { cn } from 'cn';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { COMPLAINT_STATUS_DISPLAY } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import type {
  AttendedTierSnapshot,
  ComplaintStatus,
  ComplaintTarget,
} from '@/types/complaint';

export function ComplaintStatusBadge({
  status,
  target = 'ADMIN',
  simplified = false,
  prefix,
  pendingLabel,
  className,
}: {
  status: ComplaintStatus;
  target?: ComplaintTarget;
  simplified?: boolean;
  prefix?: string;
  pendingLabel?: string;
  className?: string;
}) {
  const isOrganizerStyle = target === 'ORGANIZER' || simplified;

  const baseDisplay = isOrganizerStyle
    ? status === 'RESOLVED'
      ? {
          label: 'Đã xử lý',
          className: COMPLAINT_STATUS_DISPLAY.RESOLVED.className,
        }
      : {
          label: 'Chờ xử lý',
          className: COMPLAINT_STATUS_DISPLAY.PENDING.className,
        }
    : COMPLAINT_STATUS_DISPLAY[status];

  const resolvedText =
    status === 'PENDING' && pendingLabel ? pendingLabel : baseDisplay.label;
  const label = prefix ? `${prefix} · ${resolvedText}` : resolvedText;

  return (
    <Badge variant="outline" className={cn(baseDisplay.className, className)}>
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
  const [openZoom, setOpenZoom] = React.useState(false);

  if (!imageUrl) return null;

  return (
    <>
      <div className="relative inline-block">
        <button
          type="button"
          onClick={() => setOpenZoom(true)}
          aria-label="Phóng to ảnh minh chứng"
          className="group relative size-24 overflow-hidden rounded-lg border border-border bg-muted/30 transition-transform hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <FallbackImage
            src={imageUrl}
            alt="Ảnh minh chứng khiếu nại"
            className="h-full w-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100">
            <ZoomIn className="size-4 text-white" />
          </span>
        </button>

        {onRemove ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onRemove}
            aria-label="Gỡ ảnh minh chứng"
            className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
          >
            <X className="size-3" />
          </button>
        ) : null}
      </div>

      <Dialog open={openZoom} onOpenChange={setOpenZoom}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-sm font-medium">
              Ảnh minh chứng khiếu nại
            </DialogTitle>
          </DialogHeader>
          <div className="flex max-h-[72vh] items-center justify-center overflow-hidden rounded-lg bg-muted/20 p-2">
            <FallbackImage
              src={imageUrl}
              alt="Ảnh minh chứng khiếu nại phóng to"
              className="max-h-[66vh] w-auto rounded-md object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function ComplaintRepliesSection({
  target = 'ADMIN',
  status,
  organizerReply = null,
  organizerRepliedAt = null,
  adminReply = null,
  adminRepliedAt = null,
  showPendingPlaceholder = false,
  isInProgress = false,
  viewer = 'customer',
}: {
  target?: ComplaintTarget;
  status?: ComplaintStatus;
  organizerReply?: string | null;
  organizerRepliedAt?: string | null;
  adminReply?: string | null;
  adminRepliedAt?: string | null;
  showPendingPlaceholder?: boolean;
  isInProgress?: boolean;
  viewer?: 'customer' | 'organizer';
}) {
  if (target === 'ORGANIZER') {
    const trimmedOrgReply = organizerReply?.trim() ?? '';
    if (!trimmedOrgReply) {
      if (!showPendingPlaceholder) return null;

      return (
        <div className="flex items-start gap-2.5 rounded-lg border border-dashed border-border bg-muted/25 p-3 text-xs text-muted-foreground">
          <Clock3 className="mt-0.5 size-4 shrink-0 text-amber-600" />
          <p>
            {viewer === 'organizer'
              ? 'Khiếu nại này đang chờ bạn phản hồi.'
              : 'Khiếu nại của bạn đã được gửi tới Nhà tổ chức và đang chờ phản hồi.'}
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-2 rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
            <Building2 className="size-3.5 text-emerald-600" />
            Phản hồi xử lý từ Nhà tổ chức
            {organizerRepliedAt ? (
              <span className="font-normal text-muted-foreground">
                · {formatDateTime(organizerRepliedAt)}
              </span>
            ) : null}
          </span>
        </div>
        <p className="whitespace-pre-line text-foreground/90">
          {trimmedOrgReply}
        </p>
      </div>
    );
  }

  const trimmedReply = adminReply?.trim() ?? '';
  const hasAdminResult = Boolean(trimmedReply);
  const inProgress = status ? status === 'PROCESSING' : isInProgress;
  const isResolved = status === 'RESOLVED';

  if (!hasAdminResult) {
    if (!showPendingPlaceholder) return null;

    const pendingMessage =
      viewer === 'organizer'
        ? inProgress
          ? 'Khiếu nại đang được Quản trị viên tiếp nhận và xử lý.'
          : isResolved
            ? 'Khiếu nại đã được Quản trị viên xử lý.'
            : 'Khiếu nại đang chờ Quản trị viên tiếp nhận và xử lý.'
        : inProgress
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
