'use client';

import {
  ArrowLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Loader2,
  MapPin,
  Ticket,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import {
  ORDER_STATUS_DISPLAY,
  PAYMENT_POLL_INTERVAL_MS,
} from '@/lib/constants';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import { ordersService } from '@/services/orders.service';
import type { Order, OrderPaymentInfo } from '@/types/order';

function CopyRow({
  label,
  value,
  displayValue,
  copiedKey,
  onCopy,
}: {
  label: string;
  value: string;
  displayValue?: string;
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
}) {
  const isCopied = copiedKey === label;
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-3 py-2 text-sm">
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className="truncate font-mono text-xs font-semibold text-foreground sm:text-sm">
          {displayValue ?? value}
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Sao chép ${label}`}
        onClick={() => onCopy(label, value)}
      >
        {isCopied ? (
          <Check className="size-4 text-emerald-600" />
        ) : (
          <Copy className="size-4" />
        )}
      </Button>
    </div>
  );
}

export function CheckoutClient({ orderCode }: { orderCode: string }) {
  const [order, setOrder] = React.useState<Order | null>(null);
  const [paymentInfo, setPaymentInfo] = React.useState<OrderPaymentInfo | null>(
    null,
  );
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [paying, setPaying] = React.useState(false);
  const [cancelling, setCancelling] = React.useState(false);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  React.useEffect(() => {
    let ignore = false;

    async function loadCheckout() {
      setLoading(true);
      setError(null);
      try {
        const [orderData, infoData] = await Promise.all([
          ordersService.getOrderByCode(orderCode),
          ordersService.getPaymentInfo(orderCode),
        ]);
        if (!ignore) {
          setOrder(orderData);
          setPaymentInfo(infoData);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải thông tin đơn hàng';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadCheckout();

    return () => {
      ignore = true;
    };
  }, [orderCode]);

  // Tự động kiểm tra trạng thái đơn hàng mỗi 3 giây khi đang chờ thanh toán
  React.useEffect(() => {
    if (order?.status !== 'PENDING') return;

    const timer = window.setInterval(() => {
      void ordersService
        .getOrderByCode(orderCode)
        .then((latest) => {
          setOrder(latest);
          if (latest.status === 'PAID') {
            toast.success('Thanh toán thành công! Vé QR đã được xuất.');
          }
        })
        .catch(() => {
          // Ignore transient polling errors
        });
    }, PAYMENT_POLL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [order?.status, orderCode]);

  async function handleCopy(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(label);
      toast.success(`Đã sao chép ${label}`);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === label ? null : prev));
      }, 1500);
    } catch {
      toast.error('Không thể sao chép, vui lòng copy thủ công');
    }
  }

  async function handlePayMock() {
    if (!order || order.status !== 'PENDING' || paying || cancelling) return;
    setPaying(true);
    try {
      const res = await ordersService.payMockOrder(order.orderCode);
      setOrder(res.order);
      toast.success(res.message);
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
      <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-80 rounded-xl" />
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

  if (isPaid) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card>
          <CardContent className="flex flex-col items-center gap-4 p-8">
            <div className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="size-9" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-foreground">
                Thanh toán thành công!
              </h1>
              <p className="text-sm text-muted-foreground">
                Đơn hàng <strong className="font-mono">{order.orderCode}</strong>{' '}
                đã được xác nhận và xuất vé QR điện tử.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-2 pt-2">
              <Link href="/profile/tickets" className={buttonVariants()}>
                <Ticket className="size-4" />
                Xem vé điện tử
              </Link>
              <Link
                href="/profile/orders"
                className={buttonVariants({ variant: 'outline' })}
              >
                Đơn hàng của tôi
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-8 sm:px-6">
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
          <h1 className="text-2xl font-bold tracking-tight">
            Thanh toán VietQR
          </h1>
          <Badge variant="outline" className={statusMeta.className}>
            {statusMeta.label}
          </Badge>
        </div>
        <p className="font-mono text-xs text-muted-foreground">
          Mã đơn: {order.orderCode}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        {/* Cột trái: Mã QR VietQR & Thông tin chuyển khoản */}
        {isPending && paymentInfo ? (
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Quét mã để thanh toán</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="mx-auto w-fit rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={paymentInfo.qrUrl}
                  alt={`Mã VietQR cho đơn ${order.orderCode}`}
                  className="mx-auto h-64 w-auto object-contain"
                />
              </div>

              <div className="space-y-2">
                <CopyRow
                  label="Ngân hàng"
                  value={paymentInfo.bankId}
                  displayValue={
                    paymentInfo.bankId === 'TPB'
                      ? 'TPBank (TPB)'
                      : paymentInfo.bankId
                  }
                  copiedKey={copiedKey}
                  onCopy={(k, v) => void handleCopy(k, v)}
                />
                <CopyRow
                  label="Số tài khoản"
                  value={paymentInfo.accountNo}
                  copiedKey={copiedKey}
                  onCopy={(k, v) => void handleCopy(k, v)}
                />
                <CopyRow
                  label="Số tiền"
                  value={String(Math.round(paymentInfo.totalAmount))}
                  displayValue={formatCurrencyVnd(paymentInfo.totalAmount)}
                  copiedKey={copiedKey}
                  onCopy={(k, v) => void handleCopy(k, v)}
                />
                <CopyRow
                  label="Nội dung chuyển khoản"
                  value={paymentInfo.transferContent}
                  copiedKey={copiedKey}
                  onCopy={(k, v) => void handleCopy(k, v)}
                />
              </div>

              <div className="flex items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-800">
                <Loader2 className="size-4 animate-spin" />
                <span>Hệ thống đang tự động chờ nhận thanh toán...</span>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="p-8 text-center text-sm text-muted-foreground">
              Đơn hàng này đã {statusMeta.label.toLowerCase()}.
            </CardContent>
          </Card>
        )}

        {/* Cột phải: Tóm tắt đơn hàng */}
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Tóm tắt đơn hàng</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            {order.event ? (
              <div className="space-y-1.5 text-sm">
                <Link
                  href={`/events/${order.event.slug}`}
                  className="font-semibold text-foreground hover:text-primary hover:underline"
                >
                  {order.event.title}
                </Link>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarClock className="size-3.5 text-primary" />
                  {formatDateTime(order.event.startTime)}
                </p>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MapPin className="size-3.5 text-primary" />
                  {order.event.venueName}, {order.event.city}
                </p>
              </div>
            ) : null}

            <Separator />

            <div className="space-y-2">
              {(order.items ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 text-sm"
                >
                  <span className="text-muted-foreground">
                    {item.tierName} ×{' '}
                    <strong className="text-foreground">{item.quantity}</strong>
                  </span>
                  <span className="font-medium text-foreground">
                    {formatCurrencyVnd(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-2">
              {(order.organizerDiscountAmount ?? 0) > 0 ||
              (order.platformDiscountAmount ?? 0) > 0 ? (
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">
                    Giảm giá
                    {order.voucherCode ? ` (${order.voucherCode})` : ''}
                  </span>
                  <span className="font-medium text-emerald-600 tabular-nums">
                    -
                    {formatCurrencyVnd(
                      (order.organizerDiscountAmount ?? 0) +
                        (order.platformDiscountAmount ?? 0),
                    )}
                  </span>
                </div>
              ) : null}

              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  Tổng thanh toán
                </span>
                <span className="text-xl font-bold text-primary tabular-nums">
                  {formatCurrencyVnd(order.totalAmount)}
                </span>
              </div>
            </div>

            {isPending ? (
              <div className="space-y-2 pt-1">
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

                {paymentInfo?.enableMockPayment ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={isBusy}
                    onClick={() => void handlePayMock()}
                    className="w-full"
                  >
                    {paying ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <CreditCard className="size-3.5" />
                    )}
                    Thanh toán giả lập (Test)
                  </Button>
                ) : null}
              </div>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
