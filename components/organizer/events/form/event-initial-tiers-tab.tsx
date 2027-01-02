'use client';

import { Loader2, MapPinPen, Plus, Send, Ticket, Trash2 } from 'lucide-react';
import * as React from 'react';
import { SeatMapZoneEditorDialog } from '@/components/organizer/events/seat-map-zone-editor-dialog';
import { SeatMapCard } from '@/components/shared/seat-map-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatCurrencyVnd } from '@/lib/format';
import type { SeatMapShape, TicketTier } from '@/types/ticket';

export interface TicketTierDraft {
  key: number;
  name: string;
  price: string;
  totalQuantity: string;
  mapShape?: SeatMapShape | null;
}

export function EventInitialTiersTab({
  tierDrafts,
  seatMapPreviewSrc,
  uploadingSeatMap,
  submitting,
  disabled,
  onAddTier,
  onUpdateTier,
  onRemoveTier,
  onApplyDraftZones,
  onSeatMapSelect,
  onSeatMapRecrop,
  onSeatMapRemove,
  onSubmit,
}: {
  tierDrafts: TicketTierDraft[];
  seatMapPreviewSrc: string;
  uploadingSeatMap: boolean;
  submitting: boolean;
  disabled: boolean;
  onAddTier: () => void;
  onUpdateTier: (
    key: number,
    field: 'name' | 'price' | 'totalQuantity',
    value: string,
  ) => void;
  onRemoveTier: (key: number) => void;
  onApplyDraftZones: (
    shapesByTierKey: Record<number, SeatMapShape | null>,
  ) => void;
  onSeatMapSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSeatMapRecrop?: () => void;
  onSeatMapRemove: () => void;
  onSubmit: () => void;
}) {
  const [zoneEditorOpen, setZoneEditorOpen] = React.useState(false);

  const previewTiers = React.useMemo<TicketTier[]>(
    () =>
      tierDrafts.map((tier, idx) => {
        const parsedPrice = Number(tier.price);
        const parsedQty = Number(tier.totalQuantity);
        const qty =
          Number.isInteger(parsedQty) && parsedQty > 0 ? parsedQty : 1;
        return {
          id: tier.key,
          eventId: 0,
          name: tier.name.trim() || `Vùng vé #${idx + 1}`,
          price:
            tier.price.trim() !== '' &&
            Number.isFinite(parsedPrice) &&
            parsedPrice >= 0
              ? parsedPrice
              : 0,
          totalQuantity: qty,
          soldQuantity: 0,
          availableQuantity: qty,
          mapShape: tier.mapShape ?? null,
          createdAt: '',
          updatedAt: '',
        };
      }),
    [tierDrafts],
  );

  return (
    <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
      <div className="min-w-0 space-y-4 lg:col-span-2">
        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="flex items-center gap-2">
                <Ticket className="size-4 text-primary" />
                Vùng vé mở bán
              </CardTitle>
              <Badge variant="secondary">{tierDrafts.length} vùng</Badge>
            </div>
            <CardAction>
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={disabled}
                onClick={onAddTier}
              >
                <Plus className="size-4" />
                Thêm vùng vé
              </Button>
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-3">
            {tierDrafts.map((tier, index) => {
              const parsedPrice = Number(tier.price);
              const pricePreview =
                tier.price.trim() !== '' &&
                Number.isFinite(parsedPrice) &&
                parsedPrice >= 0
                  ? formatCurrencyVnd(parsedPrice)
                  : null;

              return (
                <div
                  key={tier.key}
                  className="space-y-3 rounded-xl border border-border bg-muted/20 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-muted-foreground">
                      Vùng vé #{index + 1}
                    </span>
                    {tierDrafts.length > 1 ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        disabled={disabled}
                        onClick={() => onRemoveTier(tier.key)}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                        Xóa
                      </Button>
                    ) : null}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor={`tier-name-${tier.key}`}>
                        Tên vùng <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id={`tier-name-${tier.key}`}
                        value={tier.name}
                        onChange={(e) =>
                          onUpdateTier(tier.key, 'name', e.target.value)
                        }
                        placeholder="VD: Vùng ghế VIP"
                        maxLength={100}
                        disabled={disabled}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Label htmlFor={`tier-price-${tier.key}`}>
                          Giá vé (VND){' '}
                          <span className="text-destructive">*</span>
                        </Label>
                        {pricePreview ? (
                          <span className="text-[11px] font-medium text-primary">
                            {pricePreview}
                          </span>
                        ) : null}
                      </div>
                      <Input
                        id={`tier-price-${tier.key}`}
                        type="number"
                        min={0}
                        step="any"
                        value={tier.price}
                        onChange={(e) =>
                          onUpdateTier(tier.key, 'price', e.target.value)
                        }
                        placeholder="200000"
                        disabled={disabled}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor={`tier-qty-${tier.key}`}>
                        Số lượng chỗ{' '}
                        <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id={`tier-qty-${tier.key}`}
                        type="number"
                        min={1}
                        step={1}
                        value={tier.totalQuantity}
                        onChange={(e) =>
                          onUpdateTier(
                            tier.key,
                            'totalQuantity',
                            e.target.value,
                          )
                        }
                        placeholder="100"
                        disabled={disabled}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <SeatMapCard
          imageUrl={seatMapPreviewSrc}
          title="Ảnh sơ đồ vùng (tùy chọn)"
          ticketTiers={previewTiers}
          editable
          uploading={uploadingSeatMap}
          uploadingText="Đang tải ảnh lên Cloudinary..."
          disabled={disabled}
          inputId="event-seat-map-file"
          headerExtraAction={
            seatMapPreviewSrc && previewTiers.length > 0 ? (
              <Button
                type="button"
                size="sm"
                disabled={disabled || uploadingSeatMap}
                onClick={() => setZoneEditorOpen(true)}
              >
                <MapPinPen className="size-4" />
                Khoanh vùng
              </Button>
            ) : null
          }
          onFileSelect={onSeatMapSelect}
          onRecrop={onSeatMapRecrop}
          onRemove={onSeatMapRemove}
        />

        <Button
          type="button"
          disabled={disabled}
          onClick={onSubmit}
          className="w-full"
        >
          {submitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Send className="size-4" />
          )}
          Tạo &amp; Gửi duyệt
        </Button>
      </div>

      {seatMapPreviewSrc ? (
        <SeatMapZoneEditorDialog
          open={zoneEditorOpen}
          imageUrl={seatMapPreviewSrc}
          ticketTiers={previewTiers}
          onOpenChange={setZoneEditorOpen}
          onApplyDraft={onApplyDraftZones}
        />
      ) : null}
    </div>
  );
}
