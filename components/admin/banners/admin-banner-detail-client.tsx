'use client';

import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { BannerStatusBadge } from '@/components/shared/banner-status-badge';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { SessionExpiredError } from '@/lib/api';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import { bannersService } from '@/services/banners.service';
import type { BannerBookingItem } from '@/types/banner';

export function AdminBannerDetailClient({ bookingId }: { bookingId: number }) {
  const [booking, setBooking] = React.useState<BannerBookingItem | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);
  const [rejectOpen, setRejectOpen] = React.useState(false);
  const [rejectionReason, setRejectionReason] = React.useState('');

  React.useEffect(() => {
    let ignore = false;
    async function run() {
      try {
        const data = await bannersService.getAdminBookingDetail(bookingId);
        if (!ignore) setBooking(data);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải chi tiết đăng ký banner',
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

  async function handleApprove() {
    if (!booking) return;
    setSubmitting(true);
    try {
      const res = await bannersService.reviewBooking(booking.id, {
        approved: true,
      });
      toast.success(res.message);
      setBooking(res.booking);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể duyệt đăng ký banner',
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReject(e: React.FormEvent) {
    e.preventDefault();
    if (!booking) return;
    const trimmed = rejectionReason.trim();
    if (!trimmed) {
      toast.error('Vui lòng nhập lý do từ chối');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bannersService.reviewBooking(booking.id, {
        approved: false,
        rejectionReason: trimmed,
      });
      toast.success(res.message);
      setBooking(res.booking);
      setRejectOpen(false);
      setRejectionReason('');
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể từ chối đăng ký banner',
      );
    } finally {
      setSubmitting(false);
    }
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/admin/banners"
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            Quay lại quản lý Banner
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">
              {booking.bookingCode}
            </h1>
            <BannerStatusBadge status={booking.status} />
          </div>
        </div>

        {booking.status === 'PENDING_APPROVAL' ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => setRejectOpen(true)}
              className="text-destructive hover:text-destructive"
            >
              Từ chối
            </Button>
            <Button
              type="button"
              disabled={submitting}
              onClick={() => void handleApprove()}
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
              Duyệt &amp; gửi mail thanh toán
            </Button>
          </div>
        ) : null}
      </div>

      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-base">Thông tin chi tiết</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 pt-4">
          {booking.event?.bannerUrl ? (
            <div className="aspect-video max-w-2xl overflow-hidden rounded-lg border border-border bg-muted">
              <FallbackImage
                src={booking.event.bannerUrl}
                alt={booking.event.title}
                className="h-full w-full object-cover"
              />
            </div>
          ) : null}

          <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <dt className="text-muted-foreground">Sự kiện</dt>
              <dd className="font-medium text-foreground">
                {booking.event?.title ?? `#${booking.eventId}`}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Nhà tổ chức</dt>
              <dd className="font-medium text-foreground">
                {booking.organizer?.organizationName ||
                  booking.organizer?.fullName ||
                  '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Email liên hệ</dt>
              <dd className="font-medium text-foreground">
                {booking.organizer?.email ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Vị trí Banner</dt>
              <dd className="font-medium text-foreground">
                Vị trí {booking.slotNumber}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Thời gian hiển thị</dt>
              <dd className="font-medium tabular-nums">
                {formatDateTime(booking.startAt)} –{' '}
                {formatDateTime(booking.endAt)}
              </dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Số tiền</dt>
              <dd className="text-base font-bold text-emerald-700 tabular-nums">
                {formatCurrencyVnd(booking.amount)}
              </dd>
            </div>
            {booking.paymentExpiresAt ? (
              <div>
                <dt className="text-muted-foreground">Hạn thanh toán</dt>
                <dd className="font-medium text-amber-700 tabular-nums">
                  {formatDateTime(booking.paymentExpiresAt)}
                </dd>
              </div>
            ) : null}
            {booking.paidAt ? (
              <div>
                <dt className="text-muted-foreground">Đã thanh toán lúc</dt>
                <dd className="font-medium text-emerald-700 tabular-nums">
                  {formatDateTime(booking.paidAt)}
                </dd>
              </div>
            ) : null}
            {booking.paymentRef ? (
              <div>
                <dt className="text-muted-foreground">Mã giao dịch</dt>
                <dd className="font-mono font-medium">{booking.paymentRef}</dd>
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

      <Dialog
        open={rejectOpen}
        onOpenChange={(nextOpen) => {
          if (!nextOpen && !submitting) setRejectOpen(false);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Từ chối đăng ký Banner</DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleReject(e)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="bannerRejectionReason">Lý do từ chối *</Label>
              <Textarea
                id="bannerRejectionReason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Nhập lý do gửi kèm email cho Nhà tổ chức..."
                rows={4}
                disabled={submitting}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
                onClick={() => setRejectOpen(false)}
              >
                Hủy
              </Button>
              <Button type="submit" variant="destructive" disabled={submitting}>
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                Xác nhận từ chối
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
