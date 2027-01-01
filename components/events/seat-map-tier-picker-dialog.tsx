'use client';

import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { formatCurrencyVnd } from '@/lib/format';
import type { TicketTier } from '@/types/ticket';

export function SeatMapTierPickerDialog({
  tier,
  currentQty,
  quantity,
  onQuantityChange,
  onClose,
  onClear,
  onConfirm,
}: {
  tier: TicketTier | null;
  currentQty: number;
  quantity: number;
  onQuantityChange: (nextQty: number) => void;
  onClose: () => void;
  onClear: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      open={Boolean(tier)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-sm">
        {tier ? (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                {tier.mapShape?.color ? (
                  <span
                    className="size-3 shrink-0 rounded-full"
                    style={{ backgroundColor: tier.mapShape.color }}
                  />
                ) : null}
                <DialogTitle>{tier.name}</DialogTitle>
              </div>
              <DialogDescription className="flex flex-wrap items-center gap-2 pt-0.5">
                <span className="font-bold text-primary">
                  {formatCurrencyVnd(tier.price)} / vé
                </span>
                <span>·</span>
                <span>Còn {tier.availableQuantity} chỗ</span>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-1">
              <div className="space-y-2">
                <p className="text-xs font-medium text-muted-foreground">
                  Chọn nhanh số lượng
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[1, 2, 4, 6].map((preset) => (
                    <Button
                      key={preset}
                      type="button"
                      size="xs"
                      variant={quantity === preset ? 'default' : 'outline'}
                      disabled={preset > tier.availableQuantity}
                      onClick={() => onQuantityChange(preset)}
                    >
                      {preset} vé
                    </Button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/25 px-3 py-2.5">
                <span className="text-sm font-medium text-foreground">
                  Số lượng vé
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    disabled={quantity <= 0}
                    onClick={() => onQuantityChange(Math.max(0, quantity - 1))}
                    aria-label="Giảm số lượng"
                  >
                    <Minus className="size-3.5" />
                  </Button>
                  <Input
                    type="number"
                    min={0}
                    max={tier.availableQuantity}
                    step={1}
                    value={quantity}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === '') {
                        onQuantityChange(0);
                        return;
                      }
                      const num = Math.floor(Number(raw));
                      if (!Number.isFinite(num)) return;
                      onQuantityChange(
                        Math.max(0, Math.min(tier.availableQuantity, num)),
                      );
                    }}
                    aria-label="Số lượng vé cần chọn"
                    className="h-8 w-14 px-1.5 text-center font-mono text-sm font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    disabled={quantity >= tier.availableQuantity}
                    onClick={() =>
                      onQuantityChange(
                        Math.min(tier.availableQuantity, quantity + 1),
                      )
                    }
                    aria-label="Tăng số lượng"
                  >
                    <Plus className="size-3.5" />
                  </Button>
                </div>
              </div>

              <div className="flex items-baseline justify-between border-t border-border pt-2.5 text-sm">
                <span className="text-muted-foreground">Tạm tính hạng này</span>
                <span className="font-bold text-primary tabular-nums">
                  {formatCurrencyVnd(tier.price * quantity)}
                </span>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:justify-between">
              {currentQty > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={onClear}
                >
                  Bỏ chọn
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={onClose}
                >
                  Hủy
                </Button>
              )}
              <Button type="button" size="sm" onClick={onConfirm}>
                {quantity === 0 ? 'Xác nhận bỏ chọn' : `Chọn ${quantity} vé`}
              </Button>
            </DialogFooter>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
