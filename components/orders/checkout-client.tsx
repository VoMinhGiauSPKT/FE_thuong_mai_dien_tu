'use client';

import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { ORDER_STATUS_DISPLAY } from '@/lib/constants';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import { ordersService } from '@/services/orders.service';
import type { Order } from '@/types/order';

export function CheckoutClient({ orderCode }: { orderCode: string }) {
  const router = useRouter();
  const [order, setOrder] = React.useState<Order | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [paying, setPaying] = React.useState(false);
  const [cancelling, setCancelling] = React.useState(false);

  React.useEffect(() => {
    let ignore = false;

    async function loadOrder() {
      setLoading(true);
      setError(null);
      try {
        const data = await ordersService.getOrderByCode(orderCode);
        if (!ignore) {
          setOrder(data);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error ? err.message : 'Không thể tải thông tin đơn hàng';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadOrder();

    return () => {
      ignore = true;
    };
  }, [orderCode]);

  async function handlePayMock() {
    if (!order || order.status !== 'PENDING' || paying || cancelling) return;
    setPaying(true);
    try {
      const res = await ordersService.payMockOrder(order.orderCode);
      setOrder(res.order);
      toast.success(res.message);
      router.push('/profile/tickets');
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể thanh toán đơn hàng',
      );
    } finally {
      setPaying(false);
    }
  }

  async function handleCancel() {
    if (!order || order.status !== 'PENDING' || paying || cancelling) return;
    setCancelling(true);
    try {
      const res = await ordersService.cancelOrder(order.orderCode);
      setOrder((prev) => (prev ? { ...prev, status: res.order.status } : prev));
      toast.success(res.message);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể hủy đơn hàng',
      );
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 rounded-xl lg:col-span-2" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-xl border border-border bg-card p-6">
          <p className="text-sm font-medium text-destructive">
            {error || 'Không tìm thấy đơn hàng'}
          </p>
          <Link
            href="/profile/orders"
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
              className: 'mt-4',
            })}
          >
            <ArrowLeft className="size-4" />
            Xem đơn hàng của tôi
          </Link>
        </div>
      </div>
    );
  }

  const statusMeta = ORDER_STATUS_DISPLAY[order.status];
  const isPending = order.status === 'PENDING';
  const isPaid = order.status === 'PAID';
  const isBusy = paying || cancelling;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/profile/orders"
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground hover:text-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            Đơn hàng của tôi
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">Thanh toán đơn hàng</h1>
            <Badge variant="outline" className={statusMeta.className}>
              {statusMeta.label}
            </Badge>
          </div>
          <p className="font-mono text-xs text-muted-foreground">
            Mã đơn: {order.orderCode}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="space-y-4 lg:col-span-2">
          {order.event ? (
            <Card>
              <CardHeader className="border-b">
                <CardTitle>Thông tin sự kiện</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-4 sm:flex-row">
                <div className="h-28 w-full shrink-0 overflow-hidden rounded-lg bg-muted/30 sm:w-44">
                  <FallbackImage
                    src={order.event.bannerUrl}
                    alt={order.event.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 space-y-2 text-sm">
                  <Link
                    href={`/events/${order.event.slug}`}
                    className="font-semibold text-foreground hover:text-primary hover:underline"
                  >
                    {order.event.title}
                  </Link>
                  <div className="flex items-start gap-2 text-xs text-muted-foreground">
                    <CalendarClock className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>{formatDateTime(order.event.startTime)}</span>
                  </div>
                  <div className="flex items-start gap-2 text-xs text-muted-foreground">
                    <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                    <span>
                      {order.event.venueName} — {order.event.address},{' '}
                      {order.event.city}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Chi tiết vùng vé</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {(order.items ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/15 px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-foreground">{item.tierName}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrencyVnd(item.unitPrice)} × {item.quantity}
                    </p>
                  </div>
                  <p className="font-semibold text-foreground">
                    {formatCurrencyVnd(item.subtotal)}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="border-b">
            <CardTitle>Tổng kết thanh toán</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <div className="flex justify-between gap-2">
                <span>Phương thức</span>
                <span className="font-medium text-foreground">
                  {order.paymentMethod === 'MOCK'
                    ? 'Giả lập (Mock)'
                    : order.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span>Ngày đặt</span>
                <span className="font-medium text-foreground">
                  {formatDateTime(order.createdAt)}
                </span>
              </div>
              {order.paidAt ? (
                <div className="flex justify-between gap-2">
                  <span>Đã thanh toán</span>
                  <span className="font-medium text-foreground">
                    {formatDateTime(order.paidAt)}
                  </span>
                </div>
              ) : null}
            </div>

            <Separator />

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-muted-foreground">Tổng cộng</span>
              <span className="text-xl font-bold text-primary">
                {formatCurrencyVnd(order.totalAmount)}
              </span>
            </div>

            {isPending ? (
              <div className="space-y-2">
                <Button
                  type="button"
                  disabled={isBusy}
                  onClick={() => void handlePayMock()}
                  className="w-full"
                >
                  {paying ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CreditCard className="size-4" />
                  )}
                  Thanh toán ngay (Giả lập)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => void handleCancel()}
                  className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  {cancelling ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <XCircle className="size-4" />
                  )}
                  Hủy đơn
                </Button>
                <p className="text-center text-[11px] text-muted-foreground">
                  Chế độ giả lập sẽ chuyển đơn sang Đã thanh toán và xuất vé QR
                  ngay lập tức.
                </p>
              </div>
            ) : isPaid ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                  <CheckCircle2 className="size-4 shrink-0" />
                  <span>Đơn hàng đã thanh toán thành công.</span>
                </div>
                <Link
                  href="/profile/tickets"
                  className={buttonVariants({ className: 'w-full' })}
                >
                  <Ticket className="size-4" />
                  Xem vé QR của tôi
                </Link>
              </div>
            ) : (
              <div className="rounded-lg border border-border bg-muted/30 p-3 text-center text-xs text-muted-foreground">
                Đơn hàng này đã {statusMeta.label.toLowerCase()}.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
