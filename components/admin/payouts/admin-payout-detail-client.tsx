'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import {
  CreatePayoutDialog,
  type PayoutDialogTarget,
} from '@/components/admin/payouts/create-payout-dialog';
import { EventOrdersTab } from '@/components/shared/event-orders-tab';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import { payoutsService } from '@/services/payouts.service';
import type { EventPayoutHistoryResponse } from '@/types/payout';

const PAYOUT_STATE_LABEL: Record<
  EventPayoutHistoryResponse['summary']['payoutState'],
  { label: string; className: string }
> = {
  NO_REVENUE: {
    label: 'Chưa phát sinh doanh thu',
    className: '',
  },
  NOT_DUE: {
    label: 'Chưa đến hạn',
    className: '',
  },
  DUE: {
    label: 'Chờ giải ngân',
    className: 'border-primary/30 bg-accent text-primary',
  },
  PAID: {
    label: 'Đã giải ngân',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
};

export function AdminPayoutDetailClient({ eventId }: { eventId: number }) {
  const isValidId = Number.isInteger(eventId) && eventId > 0;
  const [data, setData] = React.useState<EventPayoutHistoryResponse | null>(
    null,
  );
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã sự kiện không hợp lệ',
  );
  const [refreshTick, setRefreshTick] = React.useState(0);
  const [dialogOpen, setDialogOpen] = React.useState(false);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const res = await payoutsService.getAdminEventPayoutHistory(eventId);
        if (!ignore) setData(res);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải thông tin giải ngân';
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
  }, [eventId, isValidId, refreshTick]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <Skeleton className="h-16 w-full rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
        <Skeleton className="h-80 rounded-xl" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto w-full max-w-lg rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm font-medium text-destructive">
          {error || 'Không tìm thấy thông tin giải ngân'}
        </p>
        <Link
          href="/admin/payouts"
          className={buttonVariants({
            variant: 'outline',
            size: 'sm',
            className: 'mt-4',
          })}
        >
          Quay lại danh sách giải ngân
        </Link>
      </div>
    );
  }

  const { event, summary, payouts } = data;
  const completedPayout = payouts.find((p) => p.status === 'COMPLETED') ?? null;
  const stateMeta = PAYOUT_STATE_LABEL[summary.payoutState];
  const canPayout =
    summary.isDue &&
    summary.paidOutAmount <= 0 &&
    summary.netPayout > 0 &&
    summary.openComplaintsCount === 0;

  const dialogTarget: PayoutDialogTarget = {
    eventId: event.id,
    title: event.title,
    organizerName: event.organizerName,
    organizerEmail: event.organizerEmail,
    totalRevenue: summary.totalRevenue,
    platformFee: summary.platformFee,
    netPayout: summary.netPayout,
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="space-y-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/payouts"
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground hover:text-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            Quay lại danh sách giải ngân
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/admin/events/${event.id}`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Xem thông tin sự kiện
            </Link>
            {!completedPayout ? (
              <Button
                type="button"
                size="sm"
                disabled={!canPayout}
                onClick={() => setDialogOpen(true)}
              >
                Giải ngân
              </Button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {event.title}
          </h1>
          <Badge variant="secondary" className="font-mono text-xs">
            #{event.id}
          </Badge>
          <Badge variant="outline" className={stateMeta.className}>
            {stateMeta.label}
          </Badge>
        </div>

        {summary.openComplaintsCount > 0 ? (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
            Sự kiện đang có{' '}
            <strong>{summary.openComplaintsCount} khiếu nại chưa xử lý</strong>.
            Vui lòng giải quyết xong tại mục Khiếu nại trước khi giải ngân.
          </div>
        ) : null}

        {completedPayout ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5 text-xs text-emerald-900">
            <div className="space-y-1">
              <p>
                Đã giải ngân{' '}
                <strong>{formatCurrencyVnd(completedPayout.amount)}</strong> · Mã
                GD:{' '}
                <strong className="font-mono">
                  {completedPayout.transferRef}
                </strong>{' '}
                · Ngày chuyển: {formatDateTime(completedPayout.paidAt)}
                {completedPayout.payer
                  ? ` · Xác nhận bởi ${completedPayout.payer.fullName}`
                  : ''}
              </p>
              {completedPayout.note ? (
                <p className="text-emerald-800">
                  Ghi chú: {completedPayout.note}
                </p>
              ) : null}
            </div>
            {completedPayout.proofImageUrl ? (
              <a
                href={completedPayout.proofImageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
              >
                Xem ảnh giao dịch
              </a>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* 3 KPI cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Tổng doanh thu</CardDescription>
            <CardTitle className="text-xl font-bold tabular-nums">
              {formatCurrencyVnd(summary.totalRevenue)}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {summary.paidOrdersCount} đơn đã thanh toán
            </p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Phí sàn (5%)</CardDescription>
            <CardTitle className="text-xl font-bold tabular-nums">
              {formatCurrencyVnd(summary.platformFee)}
            </CardTitle>
            <p className="text-xs text-muted-foreground">Doanh thu nền tảng</p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Thực nhận (95%)</CardDescription>
            <CardTitle className="text-xl font-bold text-primary tabular-nums">
              {formatCurrencyVnd(summary.netPayout)}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Toàn bộ số tiền giải ngân
            </p>
          </CardHeader>
        </Card>
      </div>

      {/* Danh sách đơn hàng */}
      <EventOrdersTab mode="admin" eventId={event.id} showSummary={false} />

      <CreatePayoutDialog
        key={`${event.id}-${refreshTick}`}
        item={dialogTarget}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSuccess={() => setRefreshTick((t) => t + 1)}
      />
    </div>
  );
}
