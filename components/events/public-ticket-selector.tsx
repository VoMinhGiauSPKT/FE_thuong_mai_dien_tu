'use client';

import { cn } from 'cn';
import { Loader2, Minus, Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { EventVoucherPicker } from '@/components/events/event-voucher-picker';
import { SeatMapTierPickerDialog } from '@/components/events/seat-map-tier-picker-dialog';
import { hasInteractiveZones } from '@/components/shared/interactive-seat-map';
import { SeatMapCard } from '@/components/shared/seat-map-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { SessionExpiredError } from '@/lib/api';
import { getOrderAttributionFields } from '@/lib/analytics-attribution';
import type { EventSaleStatus } from '@/lib/event-sale';
import { formatCurrencyVnd } from '@/lib/format';
import { getAccessToken } from '@/lib/token';
import { analyticsService } from '@/services/analytics.service';
import { ordersService } from '@/services/orders.service';
import type { TicketTier } from '@/types/ticket';
import type { VoucherPreviewResponse } from '@/types/voucher';

interface PublicTicketSelectorProps {
  eventId: number;
  seatMapUrl: string | null;
  ticketTiers: TicketTier[];
  saleStatus?: EventSaleStatus;
}

export function PublicTicketSelector({
  eventId,
  seatMapUrl,
  ticketTiers,
  saleStatus = 'OPEN',
}: PublicTicketSelectorProps) {
  const router = useRouter();
  const isSalesClosed = saleStatus === 'ENDED';
  const [quantities, setQuantities] = React.useState<Record<number, number>>(
    {},
  );
  const [appliedVoucher, setAppliedVoucher] =
    React.useState<VoucherPreviewResponse | null>(null);
  const [creatingOrder, setCreatingOrder] = React.useState(false);
  const [hoveredTierId, setHoveredTierId] = React.useState<number | null>(null);
  const [pickerTier, setPickerTier] = React.useState<TicketTier | null>(null);
  const [pickerQty, setPickerQty] = React.useState<number>(1);

  function setQuantity(tier: TicketTier, rawNext: number) {
    if (isSalesClosed) return;
    const normalized = Number.isFinite(rawNext)
      ? Math.max(0, Math.min(tier.availableQuantity, Math.floor(rawNext)))
      : 0;
    setQuantities((prev) => {
      const current = prev[tier.id] ?? 0;
      if (current === normalized) return prev;
      if (current === 0 && normalized > 0) {
        analyticsService.trackEvent(
          {
            eventName: 'ADD_TO_CART',
            eventId,
            ticketTierId: tier.id,
            elementKey: 'ticket_tier_select',
          },
          `event|ADD_TO_CART|${eventId}|${tier.id}`,
        );
      }
      return { ...prev, [tier.id]: normalized };
    });
  }

  function updateQuantity(tier: TicketTier, delta: number) {
    setQuantity(tier, (quantities[tier.id] ?? 0) + delta);
  }

  const selectedItems = ticketTiers
    .map((tier) => ({
      tier,
      quantity: quantities[tier.id] ?? 0,
    }))
    .filter((item) => item.quantity > 0);

  const totalTickets = selectedItems.reduce(
    (sum, item) => sum + item.quantity,
    0,
  );
  const subtotalAmount = selectedItems.reduce(
    (sum, item) => sum + item.tier.price * item.quantity,
    0,
  );
  const effectiveVoucher = subtotalAmount > 0 ? appliedVoucher : null;
  const discountAmount = effectiveVoucher?.discountAmount ?? 0;
  const finalTotalAmount = effectiveVoucher
    ? effectiveVoucher.totalAmount
    : subtotalAmount;

  async function handleCheckout() {
    if (totalTickets === 0 || isSalesClosed || creatingOrder) return;

    if (!getAccessToken()) {
      toast.info('Vui lòng đăng nhập để tiếp tục đặt vé');
      router.push('/login');
      return;
    }

    analyticsService.trackEvent({
      eventName: 'BEGIN_CHECKOUT',
      eventId,
      elementKey: 'checkout_submit',
    });

    setCreatingOrder(true);
    try {
      const attribution = getOrderAttributionFields();
      const res = await ordersService.createOrder({
        eventId,
        items: selectedItems.map((item) => ({
          ticketTierId: item.tier.id,
          quantity: item.quantity,
        })),
        ...(effectiveVoucher
          ? effectiveVoucher.voucher.isExactCode
            ? { voucherCode: effectiveVoucher.voucher.code }
            : { voucherId: effectiveVoucher.voucher.id }
          : {}),
        ...attribution,
      });
      toast.success(res.message);
      router.push(`/checkout/${res.order.orderCode}`);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể tạo đơn hàng',
      );
    } finally {
      setCreatingOrder(false);
    }
  }

  function handleSelectTierFromMap(tier: TicketTier) {
    if (isSalesClosed || tier.availableQuantity <= 0) return;
    const current = quantities[tier.id] ?? 0;
    setPickerTier(tier);
    setPickerQty(current > 0 ? current : 1);
  }

  function handleConfirmMapPicker() {
    if (!pickerTier) return;
    const current = quantities[pickerTier.id] ?? 0;
    const target = Math.max(
      0,
      Math.min(pickerTier.availableQuantity, Math.floor(pickerQty)),
    );
    setQuantity(pickerTier, target);
    const tierRef = pickerTier;
    setPickerTier(null);
    if (target === 0 && current > 0) {
      toast.info(`Đã bỏ chọn hạng ${tierRef.name}`);
    } else if (target > 0) {
      toast.success(`Đã chọn ${target} vé ${tierRef.name}`, {
        id: `map-pick-${tierRef.id}`,
      });
      const rowEl = document.getElementById(`tier-row-${tierRef.id}`);
      rowEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
      {/* Cột trái: Sơ đồ lớn + Danh sách vùng vé */}
      <div className="min-w-0 space-y-6 lg:col-span-2">
        {seatMapUrl ? (
          <SeatMapCard
            imageUrl={seatMapUrl}
            title="Sơ đồ vùng vị trí"
            lightboxTitle="Sơ đồ vùng vị trí sự kiện"
            ticketTiers={ticketTiers}
            selectedQuantities={quantities}
            highlightedTierId={hoveredTierId}
            salesClosed={isSalesClosed}
            onSelectTier={handleSelectTierFromMap}
            onHoverTier={setHoveredTierId}
            footerNote={
              hasInteractiveZones(ticketTiers)
                ? 'Di chuột lên vùng trên sơ đồ để xem giá, bấm trực tiếp để chọn số lượng vé.'
                : undefined
            }
          />
        ) : null}

        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Chọn vùng vé tham dự</CardTitle>
              {saleStatus === 'ONGOING' ? (
                <Badge
                  variant="outline"
                  className="border-amber-200 bg-amber-50 text-amber-700"
                >
                  Đang diễn ra
                </Badge>
              ) : saleStatus === 'ENDED' ? (
                <Badge variant="secondary">Sự kiện đã kết thúc</Badge>
              ) : (
                <Badge variant="secondary">{ticketTiers.length} vùng</Badge>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {isSalesClosed ? (
              <div className="rounded-lg border border-border bg-secondary/70 px-4 py-3 text-sm text-foreground">
                Sự kiện đã kết thúc, không thể mua vé.
              </div>
            ) : null}

            {ticketTiers.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-12 text-center">
                <p className="text-sm font-medium">Chưa có vùng vé mở bán</p>
                <p className="text-xs text-muted-foreground">
                  Nhà tổ chức chưa công bố hạng vé.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {ticketTiers.map((tier) => {
                  const selectedQty = quantities[tier.id] ?? 0;
                  const isSoldOut = tier.availableQuantity <= 0;
                  const disableControls = isSalesClosed || isSoldOut;

                  return (
                    <div
                      key={tier.id}
                      id={`tier-row-${tier.id}`}
                      onMouseEnter={() => setHoveredTierId(tier.id)}
                      onMouseLeave={() => setHoveredTierId(null)}
                      className={cn(
                        'flex flex-col justify-between gap-3 rounded-xl border bg-background p-4 transition-colors sm:flex-row sm:items-center',
                        hoveredTierId === tier.id || selectedQty > 0
                          ? 'border-primary bg-primary/5'
                          : 'border-border',
                      )}
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-foreground">
                            {tier.name}
                          </p>
                          {isSoldOut ? (
                            <Badge variant="destructive">Hết vé</Badge>
                          ) : (
                            <Badge
                              variant="outline"
                              className="border-emerald-200 bg-emerald-50 text-emerald-700"
                            >
                              Còn {tier.availableQuantity} chỗ
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm font-bold text-primary">
                          {formatCurrencyVnd(tier.price)}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          disabled={disableControls || selectedQty <= 0}
                          onClick={() => updateQuantity(tier, -1)}
                          aria-label={`Giảm số lượng ${tier.name}`}
                        >
                          <Minus className="size-3.5" />
                        </Button>

                        <Input
                          type="number"
                          min={0}
                          max={tier.availableQuantity}
                          step={1}
                          disabled={disableControls}
                          value={selectedQty}
                          onChange={(e) => {
                            const raw = e.target.value;
                            if (raw === '') {
                              setQuantity(tier, 0);
                              return;
                            }
                            setQuantity(tier, Number(raw));
                          }}
                          aria-label={`Số lượng vé ${tier.name}`}
                          className="h-8 w-14 px-1.5 text-center font-mono text-sm font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                        />

                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          disabled={
                            disableControls ||
                            selectedQty >= tier.availableQuantity
                          }
                          onClick={() => updateQuantity(tier, 1)}
                          aria-label={`Tăng số lượng ${tier.name}`}
                        >
                          <Plus className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Cột phải: Tóm tắt đơn hàng */}
      <div className="space-y-4 lg:sticky lg:top-20">
        <Card>
          <CardHeader className="border-b">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-base">Tóm tắt đơn hàng</CardTitle>
              <Badge variant="secondary">{totalTickets} vé</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 pt-4">
            {selectedItems.length > 0 ? (
              <div className="space-y-2">
                {selectedItems.map(({ tier, quantity }) => (
                  <div
                    key={tier.id}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="truncate text-muted-foreground">
                      {tier.name}{' '}
                      <span className="font-medium text-foreground">
                        × {quantity}
                      </span>
                    </span>
                    <span className="shrink-0 font-medium text-foreground tabular-nums">
                      {formatCurrencyVnd(tier.price * quantity)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Chọn số lượng vé để tiếp tục.
              </p>
            )}

            <Separator />

            <EventVoucherPicker
              eventId={eventId}
              subtotalAmount={subtotalAmount}
              disabled={isSalesClosed || creatingOrder}
              appliedPreview={appliedVoucher}
              onAppliedChange={setAppliedVoucher}
            />

            <Separator />

            <div className="space-y-2">
              {effectiveVoucher ? (
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="text-muted-foreground">Giảm giá</span>
                  <span className="font-medium text-emerald-600 tabular-nums">
                    -{formatCurrencyVnd(discountAmount)}
                  </span>
                </div>
              ) : null}

              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-foreground">
                  Tổng thanh toán
                </span>
                <div className="text-right">
                  <span className="text-xl font-bold text-primary tabular-nums">
                    {formatCurrencyVnd(finalTotalAmount)}
                  </span>
                  {effectiveVoucher?.isFreeOrder ? (
                    <p className="text-xs text-emerald-600">
                      Miễn phí, xuất vé ngay
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <Button
              type="button"
              size="lg"
              disabled={totalTickets === 0 || isSalesClosed || creatingOrder}
              onClick={() => void handleCheckout()}
              className="h-10 w-full"
            >
              {creatingOrder ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              {saleStatus === 'ENDED'
                ? 'Sự kiện đã kết thúc'
                : effectiveVoucher?.isFreeOrder
                  ? 'Nhận vé miễn phí'
                  : 'Tiếp tục thanh toán'}
            </Button>
          </CardContent>
        </Card>
      </div>

      <SeatMapTierPickerDialog
        tier={pickerTier}
        currentQty={pickerTier ? (quantities[pickerTier.id] ?? 0) : 0}
        quantity={pickerQty}
        onQuantityChange={setPickerQty}
        onClose={() => setPickerTier(null)}
        onClear={() => {
          if (!pickerTier) return;
          setQuantity(pickerTier, 0);
          toast.info(`Đã bỏ chọn hạng ${pickerTier.name}`);
          setPickerTier(null);
        }}
        onConfirm={handleConfirmMapPicker}
      />
    </div>
  );
}
