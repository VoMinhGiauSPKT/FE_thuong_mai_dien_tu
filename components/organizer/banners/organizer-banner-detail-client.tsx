'use client';

import { ArrowLeft, Check, Copy, Loader2 } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { BannerStatusBadge } from '@/components/shared/banner-status-badge';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { PAYMENT_POLL_INTERVAL_MS } from '@/lib/constants';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import { bannersService } from '@/services/banners.service';
import type { BannerBookingItem } from '@/types/banner';

export function OrganizerBannerDetailClient({
  bookingId,
}: {
  bookingId: number;
}) {
  const [booking, setBooking] = React.useState<BannerBookingItem | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [cancelling, setCancelling] = React.useState(false);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = React.useState<number>(0);

  const loadDetail = React.useCallback(async () => {
    try {
      const data = await bannersService.getOrganizerBookingDetail(bookingId);
      setBooking(data);
      setRemainingSeconds(data.payment?.remainingSeconds ?? 0);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể tải thông tin banner',
      );
    } finally {
      setLoading(false);
    }
  }, [bookingId]);

  React.useEffect(() => {
    let ignore = false;
    async function run() {
      try {
        const data = await bannersService.getOrganizerBookingDetail(bookingId);
        if (ignore) return;
        setBooking(data);
        setRemainingSeconds(data.payment?.remainingSeconds ?? 0);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error ? err.message : 'Không thể tải thông tin banner',
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    void run();
    return () => {
      ignore = true;
    };
  }, [bookingId]);

  React.useEffect(() => {
    if (booking?.status !== 'PENDING_PAYMENT') return;

    const countdown = window.setInterval(() => {
      setRemainingSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);

    const poller = window.setInterval(() => {
      void loadDetail();
    }, PAYMENT_POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(countdown);
      window.clearInterval(poller);
    };
  }, [booking?.status, loadDetail]);

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success('Đã sao chép');
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      toast.error('Không thể sao chép');
    }
  }

  async function handleCancel() {
    if (!booking) return;
    setCancelling(true);
    try {
      const res = await bannersService.cancelBooking(booking.id);
      toast.success(res.message);
      await loadDetail();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Không thể hủy đăng ký');
    } finally {
      setCancelling(false);
    }
  }

  function formatCountdown(totalSec: number): string {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (!booking) {
    return (
      <Card className="p-8 text-center">
        <p className="text-sm text-muted-foreground">
          Không tìm thấy yêu cầu đăng ký banner.
        </p>
      </Card>
    );
  }

  const canCancel =
    booking.status === 'PENDING_APPROVAL' ||
    booking.status === 'PENDING_PAYMENT';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/organizer/banners"
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            Quay lại danh sách Banner
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">
              {booking.bookingCode}
            </h1>
            <BannerStatusBadge status={booking.status} />
          </div>
        </div>

        {canCancel ? (
          <Button
            type="button"
            variant="outline"
            disabled={cancelling}
            onClick={() => void handleCancel()}
            className="text-destructive hover:text-destructive"
          >
            {cancelling ? <Loader2 className="size-4 animate-spin" /> : null}
            Hủy đăng ký
          </Button>
        ) : null}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-5 lg:col-span-2">
          <Card>
            <CardHeader className="border-b">
              <CardTitle className="text-base">Thông tin đăng ký</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              {booking.event?.bannerUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted">
                  <FallbackImage
                    src={booking.event.bannerUrl}
                    alt={booking.event.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}

              <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">Sự kiện</dt>
                  <dd className="font-medium text-foreground">
                    {booking.event?.title ?? `#${booking.eventId}`}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Vị trí Banner</dt>
                  <dd className="font-medium text-foreground">
                    Vị trí {booking.slotNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Bắt đầu hiển thị</dt>
                  <dd className="font-medium tabular-nums">
                    {formatDateTime(booking.startAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Kết thúc hiển thị</dt>
                  <dd className="font-medium tabular-nums">
                    {formatDateTime(booking.endAt)}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Chi phí</dt>
                  <dd className="text-base font-bold text-primary tabular-nums">
                    {formatCurrencyVnd(booking.amount)}
                  </dd>
                </div>
                {booking.paidAt ? (
                  <div>
                    <dt className="text-muted-foreground">Đã thanh toán lúc</dt>
                    <dd className="font-medium text-emerald-700 tabular-nums">
                      {formatDateTime(booking.paidAt)}
                    </dd>
                  </div>
                ) : null}
              </dl>

              {booking.status === 'REJECTED' && booking.rejectionReason ? (
                <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
                  <p className="font-semibold">Lý do từ chối</p>
                  <p className="mt-0.5">{booking.rejectionReason}</p>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {booking.status === 'PENDING_PAYMENT' && booking.payment ? (
            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  Thanh toán VietQR / SePay
                </CardTitle>
                <CardDescription>
                  Còn lại:{' '}
                  <strong className="text-cta tabular-nums">
                    {formatCountdown(remainingSeconds)}
                  </strong>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                {booking.payment.qrUrl ? (
                  <div className="flex justify-center rounded-lg border border-border bg-white p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={booking.payment.qrUrl}
                      alt={`VietQR ${booking.bookingCode}`}
                      className="size-56 object-contain"
                    />
                  </div>
                ) : null}

                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Ngân hàng</span>
                    <span className="font-semibold">
                      {booking.payment.bankId}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Số tài khoản</span>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          'accountNo',
                          booking.payment?.accountNo ?? '',
                        )
                      }
                      className="inline-flex items-center gap-1 font-mono font-semibold text-primary"
                    >
                      {booking.payment.accountNo}
                      {copiedKey === 'accountNo' ? (
                        <Check className="size-3.5" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Chủ tài khoản</span>
                    <span className="font-semibold">
                      {booking.payment.accountName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Số tiền</span>
                    <span className="font-bold text-primary tabular-nums">
                      {formatCurrencyVnd(booking.payment.amount)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Nội dung CK</span>
                    <button
                      type="button"
                      onClick={() =>
                        void handleCopy(
                          'content',
                          booking.payment?.transferContent ?? '',
                        )
                      }
                      className="inline-flex items-center gap-1 font-mono font-semibold text-cta"
                    >
                      {booking.payment.transferContent}
                      {copiedKey === 'content' ? (
                        <Check className="size-3.5" />
                      ) : (
                        <Copy className="size-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <p className="text-center text-xs text-muted-foreground">
                  Hệ thống tự động xác nhận sau khi nhận được chuyển khoản.
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="p-5 text-sm text-muted-foreground">
              {booking.status === 'PENDING_APPROVAL'
                ? 'Yêu cầu đang chờ Admin duyệt. Sau khi duyệt, mã thanh toán VietQR sẽ hiển thị tại đây.'
                : booking.status === 'ACTIVE'
                  ? 'Thanh toán đã hoàn tất. Banner đang được kích hoạt theo lịch hiển thị.'
                  : 'Đăng ký này không còn ở trạng thái cần thanh toán.'}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
