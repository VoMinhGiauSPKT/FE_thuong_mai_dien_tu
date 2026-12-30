'use client';

import {
  CircleDollarSign,
  Percent,
  RotateCcw,
  Search,
  Ticket,
  Wallet,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { PaginationBar } from '@/components/shared/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import type {
  Order,
  OrderStatus,
  OrganizerEventOrdersSummary,
} from '@/types/order';

type StatusFilter =
  | 'ALL'
  | Extract<OrderStatus, 'PENDING' | 'PAID' | 'CANCELLED'>;

export function EventOrdersTab({
  eventId,
  mode,
  showSummary = true,
}: {
  eventId: number;
  mode: 'organizer' | 'admin';
  showSummary?: boolean;
}) {
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [summary, setSummary] =
    React.useState<OrganizerEventOrdersSummary | null>(null);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL');
  const [search, setSearch] = React.useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const [page, setPage] = React.useState(1);
  const [refreshTick, setRefreshTick] = React.useState(0);
  const [meta, setMeta] = React.useState({
    total: 0,
    page: 1,
    perPage: DEFAULT_PAGE_SIZE,
    pageCount: 1,
  });
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let ignore = false;

    async function loadOrders() {
      setLoading(true);
      setError(null);
      if (mode !== 'organizer') {
        setSummary(null);
      }
      try {
        const params = {
          page,
          perPage: DEFAULT_PAGE_SIZE,
          status: statusFilter === 'ALL' ? undefined : statusFilter,
          search: debouncedSearch || undefined,
        };

        if (mode === 'organizer') {
          const res = await ordersService.getOrganizerEventOrders(
            eventId,
            params,
          );
          if (!ignore) {
            setOrders(res.data);
            setMeta(res.meta);
            setSummary(res.summary);
          }
        } else {
          const res = await ordersService.getAdminOrders({
            ...params,
            eventId,
          });
          if (!ignore) {
            setOrders(res.data);
            setMeta(res.meta);
            setSummary(res.summary ?? null);
          }
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách đơn hàng';
        setError(msg);
        setSummary(null);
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
  }, [eventId, mode, page, statusFilter, debouncedSearch, refreshTick]);

  return (
    <div className="space-y-4">
      {showSummary && summary ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <CircleDollarSign className="size-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Tổng doanh thu</p>
                <p className="text-lg font-bold text-foreground tabular-nums">
                  {formatCurrencyVnd(summary.totalRevenue)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <Percent className="size-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Phí sàn (5%)</p>
                <p className="text-lg font-bold text-foreground tabular-nums">
                  {formatCurrencyVnd(summary.platformFee)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <Wallet className="size-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  {mode === 'admin'
                    ? 'Cần giải ngân (95%)'
                    : 'Thực nhận dự kiến (95%)'}
                </p>
                <p className="text-lg font-bold text-emerald-700 tabular-nums">
                  {formatCurrencyVnd(summary.organizerNetAmount)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                <Ticket className="size-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">
                  Vé đã bán / Đơn PAID
                </p>
                <p className="text-lg font-bold text-foreground tabular-nums">
                  {summary.totalTicketsSold} vé · {summary.paidOrdersCount} đơn
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CardTitle>Danh sách đơn hàng</CardTitle>
              {!loading && !error ? (
                <Badge variant="secondary">{meta.total} đơn</Badge>
              ) : null}
            </div>
            <div
              role="group"
              aria-label="Lọc trạng thái đơn hàng"
              className="flex flex-wrap items-center gap-1.5"
            >
              {(mode === 'admin'
                ? ORDER_FILTER_TABS.filter((f) => f.value !== 'PENDING')
                : ORDER_FILTER_TABS
              ).map((f) => (
                <Button
                  key={f.value}
                  type="button"
                  size="xs"
                  aria-pressed={statusFilter === f.value}
                  variant={statusFilter === f.value ? 'default' : 'outline'}
                  onClick={() => {
                    setStatusFilter(f.value);
                    setPage(1);
                  }}
                >
                  {f.label}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Tìm mã đơn, tên hoặc email khách hàng"
              placeholder="Tìm mã đơn, tên hoặc email khách hàng..."
              className="pl-9"
            />
          </div>

          {loading ? (
            <div className="space-y-2.5">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 p-8 text-center">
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
            <div className="rounded-lg border border-dashed border-border bg-muted/20 p-10 text-center text-xs text-muted-foreground">
              Chưa có đơn hàng nào khớp bộ lọc hiện tại.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Mã đơn</TableHead>
                    <TableHead>Khách hàng</TableHead>
                    <TableHead>Vùng vé</TableHead>
                    <TableHead className="text-right">Tổng tiền</TableHead>
                    <TableHead>Trạng thái</TableHead>
                    <TableHead>Ngày đặt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => {
                    const statusMeta = ORDER_STATUS_DISPLAY[order.status];
                    const itemsText = (order.items ?? [])
                      .map((i) => `${i.tierName} ×${i.quantity}`)
                      .join(', ');

                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-xs font-medium">
                          {order.orderCode}
                        </TableCell>
                        <TableCell className="text-xs">
                          <p className="font-medium text-foreground">
                            {order.user?.fullName ?? `User #${order.userId}`}
                          </p>
                          {order.user?.email ? (
                            <p className="text-muted-foreground">
                              {order.user.email}
                            </p>
                          ) : null}
                        </TableCell>
                        <TableCell className="max-w-52 truncate text-xs text-muted-foreground">
                          {itemsText || '—'}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-primary">
                          {formatCurrencyVnd(order.totalAmount)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={statusMeta.className}
                          >
                            {statusMeta.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {formatDateTime(order.createdAt)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}

          <PaginationBar
            page={meta.page}
            pageCount={meta.pageCount}
            total={meta.total}
            itemLabel="đơn"
            loading={loading}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>
    </div>
  );
}
