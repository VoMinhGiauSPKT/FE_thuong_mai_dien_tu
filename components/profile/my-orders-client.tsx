'use client';

import {
  CalendarClock,
  CreditCard,
  ExternalLink,
  Loader2,
  MapPin,
  ReceiptText,
  RotateCcw,
  Search,
  Ticket,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { FallbackImage } from '@/components/shared/fallback-image';
import { PaginationBar } from '@/components/shared/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { SessionExpiredError } from '@/lib/api';
import {
  DEFAULT_PAGE_SIZE,
  ORDER_FILTER_TABS,
  ORDER_STATUS_DISPLAY,
  SEARCH_DEBOUNCE_MS,
} from '@/lib/constants';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import { ordersService } from '@/services/orders.service';
import type { Order, OrderStatus } from '@/types/order';

type OrderFilterTab =
  | 'ALL'
  | Extract<OrderStatus, 'PENDING' | 'PAID' | 'CANCELLED'>;

export function MyOrdersClient() {
  const [activeTab, setActiveTab] = React.useState<OrderFilterTab>('ALL');
  const [search, setSearch] = React.useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const [page, setPage] = React.useState(1);
  const [refreshTick, setRefreshTick] = React.useState(0);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [meta, setMeta] = React.useState({
    total: 0,
    page: 1,
    perPage: DEFAULT_PAGE_SIZE,
    pageCount: 1,
  });
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [cancellingCode, setCancellingCode] = React.useState<string | null>(
    null,
  );

  React.useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      setLoading(true);
      setError(null);
      try {
        const res = await ordersService.getMyOrders({
          page,
          perPage: DEFAULT_PAGE_SIZE,
          status: activeTab === 'ALL' ? undefined : activeTab,
          search: debouncedSearch || undefined,
        });
        if (!ignore) {
          setOrders(res.data);
          setMeta(res.meta);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách đơn hàng';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadOrders();

    return () => {
      ignore = true;
    };
  }, [activeTab, debouncedSearch, page, refreshTick]);

  async function handleCancelOrder(orderCode: string) {
    if (cancellingCode) return;
    setCancellingCode(orderCode);
    try {
      const res = await ordersService.cancelOrder(orderCode);
      setOrders((prev) => {
        if (activeTab === 'PENDING') {
          return prev.filter((item) => item.orderCode !== orderCode);
        }
        return prev.map((item) =>
          item.orderCode === orderCode
            ? { ...item, status: res.order.status }
            : item,
        );
      });
      if (activeTab === 'PENDING') {
        setMeta((prev) => {
          const nextTotal = Math.max(0, prev.total - 1);
          return {
            ...prev,
            total: nextTotal,
            pageCount: Math.max(1, Math.ceil(nextTotal / prev.perPage)),
          };
        });
      }
      toast.success(res.message);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể hủy đơn hàng',
      );
    } finally {
      setCancellingCode(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <ReceiptText className="size-5 text-primary" />
            Đơn hàng của tôi
          </h1>
          <p className="text-xs text-muted-foreground">
            Theo dõi trạng thái thanh toán và quản lý các đơn đặt vé của bạn.
          </p>
        </div>
        {!loading && !error ? (
          <Badge variant="secondary">{meta.total} đơn</Badge>
        ) : null}
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (
            value === 'ALL' ||
            value === 'PENDING' ||
            value === 'PAID' ||
            value === 'CANCELLED'
          ) {
            setActiveTab(value);
            setPage(1);
          }
        }}
        className="w-full"
      >
        <TabsList
          variant="line"
          className="w-full justify-start overflow-x-auto border-b border-border whitespace-nowrap"
        >
          {ORDER_FILTER_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value} className="shrink-0">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          aria-label="Tìm theo mã đơn hoặc tên sự kiện"
          placeholder="Tìm theo mã đơn (ORD-...) hoặc tên sự kiện..."
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-44 w-full rounded-xl" />
          <Skeleton className="h-44 w-full rounded-xl" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-10 text-center">
          <p className="text-sm font-medium text-destructive">{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setRefreshTick((t) => t + 1)}
          >
            <RotateCcw className="size-4" />
            Thử lại
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-14 text-center">
          <ReceiptText className="size-8 text-muted-foreground/70" />
          <p className="text-sm font-medium">Không có đơn hàng nào</p>
          <p className="text-xs text-muted-foreground">
            {debouncedSearch
              ? 'Không tìm thấy đơn hàng phù hợp với từ khóa.'
              : 'Hãy khám phá các sự kiện đang mở bán và đặt vé ngay.'}
          </p>
          {!debouncedSearch ? (
            <Link
              href="/events"
              className={buttonVariants({
                variant: 'outline',
                size: 'sm',
                className: 'mt-2',
              })}
            >
              Khám phá sự kiện
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const statusMeta = ORDER_STATUS_DISPLAY[order.status];
            const itemsSummary = (order.items ?? [])
              .map((item) => `${item.tierName} ×${item.quantity}`)
              .join(', ');
            const isCancelling = cancellingCode === order.orderCode;

            return (
              <Card key={order.id} className="overflow-hidden">
                <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b bg-muted/20 py-3">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
                    <Link
                      href={`/checkout/${order.orderCode}`}
                      className="font-mono font-semibold text-foreground hover:text-primary hover:underline"
                    >
                      {order.orderCode}
                    </Link>
                    <span className="text-muted-foreground">
                      {formatDateTime(order.createdAt)}
                    </span>
                  </div>
                  <Badge variant="outline" className={statusMeta.className}>
                    {statusMeta.label}
                  </Badge>
                </CardHeader>

                <CardContent className="space-y-4 pt-4">
                  <div className="flex flex-col gap-3.5 sm:flex-row">
                    <div className="aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-muted/30 sm:h-20 sm:w-32">
                      <FallbackImage
                        src={order.event?.bannerUrl ?? null}
                        alt={order.event?.title ?? 'Sự kiện'}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1.5 text-sm">
                      {order.event ? (
                        <Link
                          href={`/events/${order.event.slug}`}
                          className="line-clamp-2 font-semibold text-foreground hover:text-primary hover:underline"
                        >
                          {order.event.title}
                        </Link>
                      ) : (
                        <p className="font-semibold">
                          Sự kiện #{order.eventId}
                        </p>
                      )}

                      {order.event ? (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <CalendarClock className="size-3.5 shrink-0 text-primary" />
                            {formatDateTime(order.event.startTime)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="size-3.5 shrink-0 text-primary" />
                            {order.event.venueName}, {order.event.city}
                          </span>
                        </div>
                      ) : null}

                      {itemsSummary ? (
                        <p className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Ticket className="size-3.5 shrink-0 text-primary" />
                          <span>{itemsSummary}</span>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <Separator />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs text-muted-foreground">
                        Tổng tiền:
                      </span>
                      <span className="text-lg font-bold text-primary">
                        {formatCurrencyVnd(order.totalAmount)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {order.status === 'PENDING' ? (
                        <>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isCancelling}
                            onClick={() =>
                              void handleCancelOrder(order.orderCode)
                            }
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          >
                            {isCancelling ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <XCircle className="size-3.5" />
                            )}
                            Hủy đơn
                          </Button>
                          <Link
                            href={`/checkout/${order.orderCode}`}
                            className={buttonVariants({ size: 'sm' })}
                          >
                            <CreditCard className="size-3.5" />
                            Thanh toán ngay
                          </Link>
                        </>
                      ) : order.status === 'PAID' ? (
                        <Link
                          href="/profile/tickets"
                          className={buttonVariants({ size: 'sm' })}
                        >
                          <Ticket className="size-3.5" />
                          Xem vé điện tử
                        </Link>
                      ) : order.event ? (
                        <Link
                          href={`/events/${order.event.slug}`}
                          className={buttonVariants({
                            variant: 'outline',
                            size: 'sm',
                          })}
                        >
                          <ExternalLink className="size-3.5" />
                          Xem lại sự kiện
                        </Link>
                      ) : null}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <PaginationBar
            page={meta.page}
            pageCount={meta.pageCount}
            total={meta.total}
            itemLabel="đơn"
            loading={loading}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
