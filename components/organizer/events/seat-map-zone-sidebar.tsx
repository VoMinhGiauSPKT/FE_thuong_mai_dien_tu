'use client';

import { cn } from 'cn';
import { Trash2, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrencyVnd } from '@/lib/format';
import type { SeatMapPrimitiveShape, TicketTier } from '@/types/ticket';

export const SEAT_MAP_MAX_SHAPES_PER_TIER = 12;

export const SEAT_MAP_PRESET_COLORS = [
  '#0088FF',
  '#10B981',
  '#F59E0B',
  '#FF7A3D',
  '#8B5CF6',
  '#EC4899',
] as const;

export interface TierZoneDraft {
  color: string;
  shapes: SeatMapPrimitiveShape[];
}

export function SeatMapZoneSidebar({
  ticketTiers,
  zones,
  activeTierId,
  activeDraft,
  saving,
  onSelectTier,
  onHoverShape,
  onRemoveShape,
  onPickColor,
  onClearAll,
}: {
  ticketTiers: TicketTier[];
  zones: Record<number, TierZoneDraft>;
  activeTierId: number;
  activeDraft: TierZoneDraft;
  saving: boolean;
  onSelectTier: (tier: TicketTier) => void;
  onHoverShape: (index: number | null) => void;
  onRemoveShape: (index: number) => void;
  onPickColor: (color: string) => void;
  onClearAll: () => void;
}) {
  return (
    <div className="min-w-0 space-y-4">
      <div className="space-y-2">
        <p className="text-xs font-semibold text-foreground">
          1. Chọn hạng vé để gắn vùng
        </p>
        <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
          {ticketTiers.map((tier) => {
            const isSelected = tier.id === activeTierId;
            const draft = zones[tier.id];
            const count = draft?.shapes.length ?? 0;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => onSelectTier(tier)}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors',
                  isSelected
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:bg-muted/50',
                )}
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">
                    {tier.name}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {formatCurrencyVnd(tier.price)}
                  </p>
                </div>
                {count > 0 && draft ? (
                  <Badge
                    variant="outline"
                    className="shrink-0 gap-1 border-emerald-200 bg-emerald-50 text-[10px] text-emerald-700"
                  >
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: draft.color }}
                    />
                    {count} vùng
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="shrink-0 text-[10px]">
                    Chưa gắn
                  </Badge>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-foreground">
          2. Vùng đã chọn ({activeDraft.shapes.length}/
          {SEAT_MAP_MAX_SHAPES_PER_TIER})
        </p>
        {activeDraft.shapes.length === 0 ? (
          <p className="rounded-lg border border-dashed border-border bg-muted/20 px-3 py-2.5 text-[11px] text-muted-foreground">
            Chưa có vùng nào cho hạng vé này. Bấm từng cụm ghế trên ảnh để thêm
            nhiều vùng cùng loại.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {activeDraft.shapes.map((_, idx) => (
              <span
                key={`${activeTierId}-chip-${idx}`}
                onMouseEnter={() => onHoverShape(idx)}
                onMouseLeave={() => onHoverShape(null)}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/30 py-1 pr-1 pl-2 text-[11px] font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5"
              >
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: activeDraft.color }}
                />
                <span>Vùng {idx + 1}</span>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => onRemoveShape(idx)}
                  aria-label={`Xóa vùng ${idx + 1}`}
                  className="rounded p-0.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-foreground">3. Màu sắc vùng</p>
        <div className="flex flex-wrap items-center gap-2">
          {SEAT_MAP_PRESET_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              aria-label={`Chọn màu ${hex}`}
              onClick={() => onPickColor(hex)}
              style={{ backgroundColor: hex }}
              className={cn(
                'size-7 rounded-full border-2 transition-transform hover:scale-105',
                activeDraft.color.toUpperCase() === hex
                  ? 'border-slate-900 ring-2 ring-primary/30'
                  : 'border-white shadow-xs',
              )}
            />
          ))}
        </div>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        disabled={saving || activeDraft.shapes.length === 0}
        onClick={onClearAll}
        className="w-full justify-start text-destructive hover:bg-destructive/10 hover:text-destructive"
      >
        <Trash2 className="size-4 text-destructive" />
        Xóa tất cả vùng của hạng vé này
      </Button>
    </div>
  );
}
