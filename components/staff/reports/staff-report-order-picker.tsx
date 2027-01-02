'use client';

import { cn } from 'cn';
import { Check, Loader2, ReceiptText, Search, Ticket } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { SessionExpiredError } from '@/lib/api';
import { ORDER_STATUS_DISPLAY, SEARCH_DEBOUNCE_MS } from '@/lib/constants';
import { formatCurrencyVnd } from '@/lib/format';
import { staffReportService } from '@/services/staff-report.service';
import type {
  StaffReportOrderOption,
  StaffReportTierOption,
} from '@/types/staff-report';

export function StaffReportOrderPicker({
  eventId,
  selectedOrderIds,
  disabled,
  onToggle,
  onClear,
}: {
  eventId: number;
  selectedOrderIds: number[];
  disabled: boolean;
  onToggle: (order: StaffReportOrderOption) => void;
  onClear: () => void;
}) {
  const [searchText, setSearchText] = React.useState('');
  const debouncedSearch = useDebouncedValue(searchText, SEARCH_DEBOUNCE_MS);
  const [tierFilter, setTierFilter] = React.useState('ALL');
  const [tiers, setTiers] = React.useState<StaffReportTierOption[]>([]);
  const [orders, setOrders] = React.useState<StaffReportOrderOption[]>([]);
  const [totalOrders, setTotalOrders] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  const selectedIds = React.useMemo(
    () => new Set(selectedOrderIds),
    [selectedOrderIds],
  );

  React.useEffect(() => {
    if (!eventId) return;
    let ignore = false;

    async function loadTiers() {
      try {
        const list = await staffReportService.getEventTiers(eventId);
        if (!ignore) setTiers(list);
      } catch {
        // Bỏ qua lỗi tải bộ lọc hạng vé phụ
      }
    }

    void loadTiers();
    return () => {
      ignore = true;
    };
  }, [eventId]);

  React.useEffect(() => {
    if (!eventId) return;
    let ignore = false;

    async function loadOrders() {
      setLoading(true);
      try {
        const parsedTierId =
          tierFilter !== 'ALL' ? Number(tierFilter) : undefined;
        const res = await staffReportService.searchOrdersForEvent(eventId, {
          search: debouncedSearch.trim() || undefined,
          ticketTierId:
            parsedTierId && Number.isInteger(parsedTierId)
              ? parsedTierId
              : undefined,
        });
        if (!ignore) {
          setOrders(res.orders);
          setTotalOrders(res.totalOrders);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách hóa đơn của sự kiện',
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadOrders();
    return () => {
      ignore = true;
    };
  }, [eventId, debouncedSearch, tierFilter]);

  const tierLabel =
    tierFilter === 'ALL'
      ? 'Tất cả hạng vé'
      : (tiers.find((tier) => String(tier.id) === tierFilter)?.name ??
        'Hạng vé');

  return (
    <Card className="flex flex-col lg:sticky lg:top-6">
      <CardHeader className="border-b border-border/60 pb-3.5">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold sm:text-base">
            <ReceiptText className="size-4 shrink-0 text-primary" />
            <span>Hóa đơn liên quan</span>
          </CardTitle>
          <div className="flex shrink-0 items-center gap-2">
            <Badge
              variant={selectedOrderIds.length > 0 ? 'default' : 'secondary'}
              className="font-mono text-[11px] tabular-nums"
            >
              {selectedOrderIds.length}/{totalOrders}
            </Badge>
            <button
              type="button"
              disabled={disabled || selectedOrderIds.length === 0}
              onClick={onClear}
              className={cn(
                'text-xs font-medium transition-opacity',
                selectedOrderIds.length > 0
                  ? 'text-muted-foreground hover:text-destructive'
                  : 'pointer-events-none opacity-0',
              )}
            >
              Bỏ chọn
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex min-w-0 flex-1 flex-col gap-3 pt-4">
        <div className="space-y-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="staff-report-order-search"
              value={searchText}
              disabled={disabled}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Tìm mã đơn, mã vé, tên khách..."
              className="h-9 pl-9 text-base sm:text-sm"
            />
          </div>

          {tiers.length > 0 ? (
            <Select
              value={tierFilter}
              onValueChange={(val) => setTierFilter(val ?? 'ALL')}
            >
              <SelectTrigger
                aria-label="Lọc hóa đơn theo hạng vé"
                className="h-9 w-full text-base sm:text-sm"
              >
                <span className="flex min-w-0 items-center gap-2 truncate">
                  <Ticket className="size-3.5 shrink-0 text-muted-foreground" />
                  <SelectValue>{tierLabel}</SelectValue>
                </span>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả hạng vé</SelectItem>
                {tiers.map((tier) => (
                  <SelectItem key={tier.id} value={String(tier.id)}>
                    {tier.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
        </div>

        <div className="max-h-72 min-h-52 overflow-y-auto overscroll-contain rounded-lg border border-border/80 bg-background [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] lg:max-h-96 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border [&::-webkit-scrollbar-track]:bg-transparent">
          {loading ? (
            <div className="flex h-52 items-center justify-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              Đang tải hóa đơn...
            </div>
          ) : orders.length === 0 ? (
            <div className="flex h-52 flex-col items-center justify-center gap-1.5 px-4 text-center">
              <ReceiptText className="size-6 text-muted-foreground/50" />
              <p className="text-xs font-medium text-muted-foreground">
                Không tìm thấy hóa đơn phù hợp
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {orders.map((order) => {
                const checked = selectedIds.has(order.id);
                return (
                  <button
                    key={order.id}
                    type="button"
                    role="checkbox"
                    aria-checked={checked}
                    disabled={disabled}
                    onClick={() => onToggle(order)}
                    className={cn(
                      'flex w-full touch-manipulation items-start gap-2.5 px-3 py-2.5 text-left transition-colors select-none focus-visible:bg-muted/70 focus-visible:outline-none',
                      checked
                        ? 'bg-primary/6 hover:bg-primary/10'
                        : 'hover:bg-muted/50',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border transition-colors',
                        checked
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-muted-foreground/40 bg-background',
                      )}
                    >
                      {checked ? <Check className="size-3" /> : null}
                    </span>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                        <span className="truncate font-mono text-xs font-semibold text-foreground">
                          {order.orderCode}
                        </span>
                        <Badge
                          variant="outline"
                          className={cn(
                            'h-5 shrink-0 px-1.5 text-[10px] font-medium whitespace-nowrap',
                            ORDER_STATUS_DISPLAY[order.status].className,
                          )}
                        >
                          {ORDER_STATUS_DISPLAY[order.status].label}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                        <span className="truncate">
                          {order.buyerName || 'Khách hàng'}
                        </span>
                        <span className="shrink-0 font-medium text-foreground/80 tabular-nums">
                          {formatCurrencyVnd(order.totalAmount)}
                        </span>
                      </div>
                      {order.tierNames && order.tierNames.length > 0 ? (
                        <p className="truncate text-[11px] text-muted-foreground">
                          Vé: {order.tierNames.join(', ')}
                        </p>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
