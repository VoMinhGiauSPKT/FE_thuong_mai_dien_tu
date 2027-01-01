'use client';

import { Loader2, X } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { VoucherUsageProgress } from '@/components/shared/voucher-usage-progress';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { SessionExpiredError } from '@/lib/api';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import { getAccessToken } from '@/lib/token';
import { analyticsService } from '@/services/analytics.service';
import { vouchersService } from '@/services/vouchers.service';
import type {
  AvailableVouchersResponse,
  Voucher,
  VoucherPreviewResponse,
} from '@/types/voucher';

interface EventVoucherPickerProps {
  eventId: number;
  subtotalAmount: number;
  disabled?: boolean;
  appliedPreview: VoucherPreviewResponse | null;
  onAppliedChange: (preview: VoucherPreviewResponse | null) => void;
}

function VoucherOptionCard({
  voucher,
  subtotalAmount,
  isSelected,
  onSelect,
}: {
  voucher: Voucher;
  subtotalAmount: number;
  isSelected: boolean;
  onSelect: (voucherId: number) => void;
}) {
  const remaining = Math.max(0, voucher.usageLimit - voucher.usedCount);
  const isExhausted = remaining === 0;
  const alreadyUsed = Boolean(voucher.usedByCurrentUser);
  const notEnoughSubtotal =
    subtotalAmount > 0 && subtotalAmount < voucher.minOrderAmount;

  return (
    <button
      type="button"
      disabled={
        subtotalAmount <= 0 || isExhausted || alreadyUsed || notEnoughSubtotal
      }
      onClick={() => onSelect(voucher.id)}
      className={`block w-full rounded-xl border p-3.5 text-left transition-colors ${
        isSelected
          ? 'border-primary bg-accent/70'
          : 'border-border bg-card hover:border-primary/40 hover:bg-muted/30'
      } disabled:cursor-not-allowed disabled:opacity-55`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-mono text-sm font-semibold text-foreground">
          {voucher.code}
        </span>
        <span className="text-xs font-semibold text-primary tabular-nums">
          {voucher.discountType === 'PERCENT'
            ? `-${voucher.discountValue}%`
            : `-${formatCurrencyVnd(voucher.discountValue)}`}
        </span>
      </div>

      <p className="mt-1 text-xs text-foreground/85">{voucher.name}</p>

      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-muted-foreground">
        {voucher.discountType === 'PERCENT' && voucher.maxDiscountAmount ? (
          <span>Tối đa {formatCurrencyVnd(voucher.maxDiscountAmount)}</span>
        ) : null}
        {voucher.minOrderAmount > 0 ? (
          <span>Đơn từ {formatCurrencyVnd(voucher.minOrderAmount)}</span>
        ) : null}
        <span>HSD {formatDateTime(voucher.endAt)}</span>
      </div>

      <VoucherUsageProgress
        usedCount={voucher.usedCount}
        usageLimit={voucher.usageLimit}
        variant="picker"
        className="mt-2.5"
      />

      {alreadyUsed ? (
        <p className="mt-1.5 text-[11px] font-medium text-muted-foreground">
          Bạn đã sử dụng ưu đãi này
        </p>
      ) : notEnoughSubtotal ? (
        <p className="mt-1.5 text-[11px] font-medium text-amber-700">
          Mua thêm {formatCurrencyVnd(voucher.minOrderAmount - subtotalAmount)}{' '}
          để dùng mã này
        </p>
      ) : null}
    </button>
  );
}

export function EventVoucherPicker({
  eventId,
  subtotalAmount,
  disabled = false,
  appliedPreview,
  onAppliedChange,
}: EventVoucherPickerProps) {
  const [codeInput, setCodeInput] = React.useState('');
  const [applying, setApplying] = React.useState(false);
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [available, setAvailable] =
    React.useState<AvailableVouchersResponse | null>(null);

  React.useEffect(() => {
    let ignore = false;
    const req = getAccessToken()
      ? vouchersService.getMyAvailableForEvent(eventId)
      : vouchersService.getAvailableForEvent(eventId);

    void req
      .then((data) => {
        if (!ignore) setAvailable(data);
      })
      .catch(() => {
        // Non-blocking
      });
    return () => {
      ignore = true;
    };
  }, [eventId]);

  const appliedKey = appliedPreview
    ? appliedPreview.voucher.isExactCode
      ? `code:${appliedPreview.voucher.code}`
      : `id:${appliedPreview.voucher.id}`
    : null;

  React.useEffect(() => {
    if (!appliedKey || subtotalAmount <= 0) return;

    const payload = appliedKey.startsWith('code:')
      ? {
          eventId,
          subtotalAmount,
          voucherCode: appliedKey.slice(5),
        }
      : {
          eventId,
          subtotalAmount,
          voucherId: Number(appliedKey.slice(3)),
        };

    let ignore = false;
    void vouchersService
      .preview(payload)
      .then((res) => {
        if (!ignore) onAppliedChange(res);
      })
      .catch((err) => {
        if (ignore || err instanceof SessionExpiredError) return;
        onAppliedChange(null);
        toast.error(
          err instanceof Error
            ? err.message
            : 'Mã giảm giá không còn phù hợp',
        );
      });

    return () => {
      ignore = true;
    };
  }, [eventId, subtotalAmount, appliedKey, onAppliedChange]);

  async function runPreview(params: {
    voucherCode?: string;
    voucherId?: number;
  }) {
    if (applying) return;

    if (subtotalAmount <= 0) {
      toast.info('Vui lòng chọn vé trước khi áp mã');
      return;
    }

    if (!getAccessToken()) {
      toast.info('Vui lòng đăng nhập để áp dụng mã giảm giá');
      return;
    }

    setApplying(true);
    try {
      const res = await vouchersService.preview({
        eventId,
        subtotalAmount,
        ...params,
      });
      onAppliedChange(res);
      setCodeInput(res.voucher.code);
      setPickerOpen(false);
      analyticsService.trackEvent({
        eventName: 'APPLY_VOUCHER',
        eventId,
        elementKey: res.voucher.code,
      });
      toast.success(
        `Đã áp ưu đãi ${res.voucher.code} (-${formatCurrencyVnd(res.discountAmount)})`,
      );
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể áp dụng mã giảm giá',
      );
    } finally {
      setApplying(false);
    }
  }

  function handleApplyTypedCode() {
    const trimmed = codeInput.trim().toUpperCase();
    if (!trimmed) return;
    void runPreview({ voucherCode: trimmed });
  }

  function handleClear() {
    onAppliedChange(null);
    setCodeInput('');
  }

  const totalAvailableCount =
    (available?.organizerVouchers.length ?? 0) +
    (available?.platformVouchers.length ?? 0);
  const activePreview = subtotalAmount > 0 ? appliedPreview : null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">
          Mã giảm giá
        </span>
        {totalAvailableCount > 0 ? (
          <button
            type="button"
            disabled={disabled || subtotalAmount <= 0}
            onClick={() => setPickerOpen(true)}
            className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
          >
            {activePreview
              ? `Đổi mã (${totalAvailableCount})`
              : `Chọn mã (${totalAvailableCount})`}
          </button>
        ) : null}
      </div>

      {activePreview ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-foreground">
                {activePreview.voucher.code}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {activePreview.voucher.issuerType === 'PLATFORM'
                  ? 'Ưu đãi sàn'
                  : 'Ưu đãi sự kiện'}
              </span>
            </div>
            <p className="truncate text-[11px] text-muted-foreground">
              {activePreview.voucher.name}
            </p>
          </div>

          <button
            type="button"
            aria-label="Gỡ mã giảm giá"
            onClick={handleClear}
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : (
        <div className="flex gap-2">
          <Input
            value={codeInput}
            disabled={disabled || subtotalAmount <= 0 || applying}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleApplyTypedCode();
              }
            }}
            placeholder="Nhập mã ưu đãi"
            className="h-9 font-mono text-xs uppercase"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={
              disabled || subtotalAmount <= 0 || !codeInput.trim() || applying
            }
            onClick={handleApplyTypedCode}
            className="h-9 shrink-0 px-3.5"
          >
            {applying ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              'Áp dụng'
            )}
          </Button>
        </div>
      )}

      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Chọn mã giảm giá</DialogTitle>
            <DialogDescription>Áp dụng tối đa 1 mã mỗi đơn.</DialogDescription>
          </DialogHeader>

          <div className="max-h-[60vh] space-y-4 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {available?.organizerVouchers.length ? (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Ưu đãi từ nhà tổ chức
                </p>
                {available.organizerVouchers.map((voucher) => (
                  <VoucherOptionCard
                    key={voucher.id}
                    voucher={voucher}
                    subtotalAmount={subtotalAmount}
                    isSelected={activePreview?.voucher.id === voucher.id}
                    onSelect={(voucherId) => void runPreview({ voucherId })}
                  />
                ))}
              </div>
            ) : null}

            {available?.platformVouchers.length ? (
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Ưu đãi từ DGT Events
                </p>
                {available.platformVouchers.map((voucher) => (
                  <VoucherOptionCard
                    key={voucher.id}
                    voucher={voucher}
                    subtotalAmount={subtotalAmount}
                    isSelected={activePreview?.voucher.id === voucher.id}
                    onSelect={(voucherId) => void runPreview({ voucherId })}
                  />
                ))}
              </div>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
