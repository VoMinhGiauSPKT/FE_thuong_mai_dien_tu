'use client';

import { Loader2, Save, X } from 'lucide-react';
import type * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatCurrencyVnd } from '@/lib/format';
import type { TicketTier } from '@/types/ticket';

export interface TierFormState {
  name: string;
  price: string;
  totalQuantity: string;
}

export function TierInlineForm({
  editingTier,
  form,
  savingTier,
  onChange,
  onClose,
  onSubmit,
}: {
  editingTier: TicketTier | null;
  form: TierFormState;
  savingTier: boolean;
  onChange: React.Dispatch<React.SetStateAction<TierFormState>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}) {
  const parsedPricePreview = Number(form.price);
  const pricePreviewText =
    form.price.trim() !== '' &&
    Number.isFinite(parsedPricePreview) &&
    parsedPricePreview >= 0
      ? formatCurrencyVnd(parsedPricePreview)
      : null;

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="space-y-4 rounded-xl border border-primary/25 bg-muted/20 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">
          {editingTier
            ? `Chỉnh sửa vùng: ${editingTier.name}`
            : 'Thêm vùng vé mới'}
        </h3>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={savingTier}
          onClick={onClose}
          aria-label="Đóng biểu mẫu"
        >
          <X className="size-4" />
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="tier-name">
            Tên vùng <span className="text-destructive">*</span>
          </Label>
          <Input
            id="tier-name"
            value={form.name}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, name: e.target.value }))
            }
            placeholder="VD: Vùng ghế VIP"
            maxLength={100}
            disabled={savingTier}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="tier-price">
              Giá vé (VND) <span className="text-destructive">*</span>
            </Label>
            {pricePreviewText ? (
              <span className="text-xs font-medium text-primary">
                {pricePreviewText}
              </span>
            ) : null}
          </div>
          <Input
            id="tier-price"
            type="number"
            min={0}
            step="any"
            value={form.price}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, price: e.target.value }))
            }
            placeholder="200000"
            disabled={savingTier}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tier-quantity">
            Số lượng chỗ <span className="text-destructive">*</span>
          </Label>
          <Input
            id="tier-quantity"
            type="number"
            min={Math.max(1, editingTier?.soldQuantity ?? 1)}
            step={1}
            value={form.totalQuantity}
            onChange={(e) =>
              onChange((prev) => ({
                ...prev,
                totalQuantity: e.target.value,
              }))
            }
            placeholder="100"
            disabled={savingTier}
          />
          {editingTier && editingTier.soldQuantity > 0 ? (
            <p className="text-[11px] text-muted-foreground">
              Đã bán {editingTier.soldQuantity} vé
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={savingTier}
          onClick={onClose}
        >
          Hủy
        </Button>
        <Button type="submit" size="sm" disabled={savingTier}>
          {savingTier ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {editingTier ? 'Lưu thay đổi' : 'Tạo vùng vé'}
        </Button>
      </div>
    </form>
  );
}
