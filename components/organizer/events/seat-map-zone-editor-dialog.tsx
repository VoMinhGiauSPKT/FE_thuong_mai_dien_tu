'use client';

import { cn } from 'cn';
import { Loader2 } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import {
  SEAT_MAP_MAX_SHAPES_PER_TIER,
  SEAT_MAP_PRESET_COLORS,
  SeatMapZoneSidebar,
  type TierZoneDraft,
} from '@/components/organizer/events/seat-map-zone-sidebar';
import { FallbackImage } from '@/components/shared/fallback-image';
import { renderSeatMapSvgShape } from '@/components/shared/interactive-seat-map';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SessionExpiredError } from '@/lib/api';
import {
  clonePrimitive,
  computePrimitiveCenter,
  getSeatMapPrimitives,
  isNearlySameShape,
  isPointInPrimitiveShape,
  toPayloadShape,
} from '@/lib/seat-map-geometry';
import {
  loadSeatMapCanvasData,
  traceMagicWandPolygon,
  type SeatMapRasterData,
} from '@/lib/seat-map-magic-wand';
import { ticketsService } from '@/services/tickets.service';
import type { EventStatus } from '@/types/event';
import type {
  SeatMapPoint,
  SeatMapPrimitiveShape,
  SeatMapShape,
  TicketTier,
} from '@/types/ticket';

interface SeatMapZoneEditorDialogProps {
  open: boolean;
  eventId?: number;
  imageUrl: string;
  ticketTiers: TicketTier[];
  onOpenChange: (open: boolean) => void;
  onSaved?: (ticketTiers: TicketTier[], eventStatus?: EventStatus) => void;
  onApplyDraft?: (shapesByTierId: Record<number, SeatMapShape | null>) => void;
}

function SeatMapZoneEditorBody({
  eventId,
  imageUrl,
  ticketTiers,
  onClose,
  onSaved,
  onApplyDraft,
}: {
  eventId?: number;
  imageUrl: string;
  ticketTiers: TicketTier[];
  onClose: () => void;
  onSaved?: (ticketTiers: TicketTier[], eventStatus?: EventStatus) => void;
  onApplyDraft?: (shapesByTierId: Record<number, SeatMapShape | null>) => void;
}) {
  const initialZones = React.useMemo(() => {
    const map: Record<number, TierZoneDraft> = {};
    ticketTiers.forEach((tier, idx) => {
      const shapes = getSeatMapPrimitives(tier.mapShape).map(clonePrimitive);
      const color =
        tier.mapShape?.color ??
        SEAT_MAP_PRESET_COLORS[idx % SEAT_MAP_PRESET_COLORS.length];
      map[tier.id] = { color, shapes };
    });
    return map;
  }, [ticketTiers]);

  const [zones, setZones] =
    React.useState<Record<number, TierZoneDraft>>(initialZones);
  const [activeTierId, setActiveTierId] = React.useState<number>(
    ticketTiers[0]?.id ?? 0,
  );
  const [hoveredShapeIdx, setHoveredShapeIdx] = React.useState<number | null>(
    null,
  );
  const [tolerance, setTolerance] = React.useState<number>(32);
  const [saving, setSaving] = React.useState(false);

  const [raster, setRaster] = React.useState<SeatMapRasterData | null>(null);
  const [rasterStatus, setRasterStatus] = React.useState<
    'loading' | 'ready' | 'cors-blocked'
  >('loading');

  const svgRef = React.useRef<SVGSVGElement | null>(null);

  React.useEffect(() => {
    let ignore = false;
    void loadSeatMapCanvasData(imageUrl).then((result) => {
      if (ignore) return;
      if (result.ok) {
        setRaster(result.raster);
        setRasterStatus('ready');
      } else {
        setRaster(null);
        setRasterStatus('cors-blocked');
      }
    });
    return () => {
      ignore = true;
    };
  }, [imageUrl]);

  const activeDraft = zones[activeTierId] ?? {
    color: SEAT_MAP_PRESET_COLORS[0],
    shapes: [],
  };

  function findOwningTierByPoint(point: SeatMapPoint): TicketTier | null {
    for (const tier of ticketTiers) {
      const draft = zones[tier.id];
      if (!draft) continue;
      if (draft.shapes.some((shape) => isPointInPrimitiveShape(point, shape))) {
        return tier;
      }
    }
    return null;
  }

  function findOwningTierByShape(
    candidate: SeatMapPrimitiveShape,
  ): TicketTier | null {
    for (const tier of ticketTiers) {
      const draft = zones[tier.id];
      if (!draft) continue;
      if (
        draft.shapes.some((existing) => isNearlySameShape(existing, candidate))
      ) {
        return tier;
      }
    }
    return null;
  }

  function notifyAlreadyAssigned(owner: TicketTier) {
    if (owner.id === activeTierId) {
      toast.warning(
        `Vùng này đã được chọn cho "${owner.name}" rồi. Xóa chip vùng nếu muốn chọn lại.`,
        { id: 'zone-already-selected' },
      );
      return;
    }
    toast.warning(
      `Vùng này đã thuộc hạng "${owner.name}" rồi, không thể chọn đè. Hãy xóa ở hạng "${owner.name}" trước nếu muốn đổi.`,
      { id: 'zone-already-selected' },
    );
  }

  function getSvgPercentPoint(
    clientX: number,
    clientY: number,
  ): SeatMapPoint | null {
    if (!svgRef.current) return null;
    const rect = svgRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = Math.min(
      100,
      Math.max(0, ((clientX - rect.left) / rect.width) * 100),
    );
    const y = Math.min(
      100,
      Math.max(0, ((clientY - rect.top) / rect.height) * 100),
    );
    return [Number(x.toFixed(2)), Number(y.toFixed(2))];
  }

  function handleSvgClick(e: React.MouseEvent<SVGSVGElement>) {
    if (!activeTierId) return;
    const point = getSvgPercentPoint(e.clientX, e.clientY);
    if (!point) return;

    const existingOwner = findOwningTierByPoint(point);
    if (existingOwner) {
      notifyAlreadyAssigned(existingOwner);
      return;
    }

    if (rasterStatus === 'loading') {
      toast.info('Đang phân tích ảnh sơ đồ, vui lòng thử lại sau giây lát');
      return;
    }
    if (!raster) {
      toast.error(
        'Ảnh sơ đồ từ nguồn ngoài chặn đọc màu (CORS). Vui lòng tải ảnh trực tiếp lên hệ thống.',
      );
      return;
    }

    const current = zones[activeTierId] ?? {
      color: activeDraft.color,
      shapes: [],
    };
    if (current.shapes.length >= SEAT_MAP_MAX_SHAPES_PER_TIER) {
      toast.warning(
        `Mỗi hạng vé gắn tối đa ${SEAT_MAP_MAX_SHAPES_PER_TIER} vùng trên sơ đồ`,
      );
      return;
    }

    const traced = traceMagicWandPolygon(raster, point[0], point[1], tolerance);
    if (!traced.ok) {
      if (traced.reason === 'too_large') {
        toast.error(
          'Không thể chọn vùng nền hoặc gần toàn bộ ảnh. Hãy bấm trực tiếp vào từng cụm ghế (hoặc giảm độ nhạy màu).',
          { id: 'zone-too-large' },
        );
        return;
      }
      toast.error(
        'Không nhận diện được vùng đủ lớn tại điểm vừa bấm. Hãy thử tăng độ nhạy màu hoặc bấm vào giữa mảng màu.',
      );
      return;
    }

    const candidate: SeatMapPrimitiveShape = {
      type: 'polygon',
      points: traced.points,
      color: current.color,
    };
    const owner = findOwningTierByShape(candidate);
    if (owner) {
      notifyAlreadyAssigned(owner);
      return;
    }

    const nextCount = current.shapes.length + 1;
    setZones((prev) => ({
      ...prev,
      [activeTierId]: {
        color: current.color,
        shapes: [...current.shapes, candidate],
      },
    }));
    toast.success(`Đã thêm vùng #${nextCount}`, { id: 'zone-added' });
  }

  async function handleSave() {
    if (onApplyDraft && !eventId) {
      const shapesByTierId: Record<number, SeatMapShape | null> = {};
      for (const tier of ticketTiers) {
        shapesByTierId[tier.id] = toPayloadShape(zones[tier.id]);
      }
      onApplyDraft(shapesByTierId);
      toast.success('Đã lưu vùng sơ đồ cho sự kiện');
      onClose();
      return;
    }

    if (!eventId) return;

    setSaving(true);
    try {
      const payload = {
        zones: ticketTiers.map((tier) => ({
          ticketTierId: tier.id,
          mapShape: toPayloadShape(zones[tier.id]),
        })),
      };
      const res = await ticketsService.updateSeatMapZones(eventId, payload);
      toast.success(res.message);
      onSaved?.(res.ticketTiers, res.eventStatus);
      onClose();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể lưu vùng sơ đồ tương tác',
      );
    } finally {
      setSaving(false);
    }
  }

  const activeTier = ticketTiers.find((t) => t.id === activeTierId) ?? null;

  return (
    <>
      <div className="grid min-w-0 gap-4 lg:grid-cols-3">
        <div className="min-w-0 space-y-2.5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="min-w-0 flex-1">
              Bấm trực tiếp vào từng cụm ghế trên ảnh để gắn cho
              {activeTier ? ` "${activeTier.name}"` : ' hạng vé'}.
            </span>

            {rasterStatus === 'ready' ? (
              <label className="flex shrink-0 items-center gap-2">
                <span className="shrink-0">Độ nhạy màu: {tolerance}</span>
                <input
                  type="range"
                  min={10}
                  max={80}
                  step={2}
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  className="h-1.5 w-24 cursor-pointer accent-primary"
                />
              </label>
            ) : rasterStatus === 'loading' ? (
              <span className="inline-flex shrink-0 items-center gap-1">
                <Loader2 className="size-3 animate-spin" />
                Đang đọc màu ảnh...
              </span>
            ) : null}
          </div>

          {rasterStatus === 'cors-blocked' ? (
            <p className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] text-amber-800">
              Ảnh sơ đồ từ nguồn ngoài chặn đọc màu (CORS) nên không thể tự nhận
              diện vùng. Vui lòng tải ảnh trực tiếp lên hệ thống để khoanh vùng.
            </p>
          ) : null}

          <div className="relative overflow-hidden rounded-lg border border-border bg-muted/30">
            <FallbackImage
              src={imageUrl}
              alt="Sơ đồ khoanh vùng"
              className="block h-auto w-full select-none"
            />
            <svg
              ref={svgRef}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              onClick={handleSvgClick}
              className={cn(
                'absolute inset-0 size-full',
                rasterStatus === 'cors-blocked'
                  ? 'cursor-not-allowed'
                  : 'cursor-pointer',
              )}
            >
              {ticketTiers.map((tier) => {
                const draft = zones[tier.id];
                if (!draft || draft.shapes.length === 0) return null;
                const isActive = tier.id === activeTierId;
                return (
                  <g key={tier.id}>
                    {draft.shapes.map((shape, idx) => {
                      const isSubHovered = isActive && hoveredShapeIdx === idx;
                      return (
                        <React.Fragment key={`${tier.id}-${idx}`}>
                          {renderSeatMapSvgShape(shape, {
                            fill: draft.color,
                            fillOpacity: 1,
                            stroke: '#FFFFFF',
                            strokeWidth: isSubHovered
                              ? 1.6
                              : isActive
                                ? 1.15
                                : 0.65,
                            style: isSubHovered
                              ? { filter: 'brightness(1.14)' }
                              : isActive
                                ? undefined
                                : { filter: 'brightness(0.88)' },
                            vectorEffect: 'non-scaling-stroke',
                          })}
                        </React.Fragment>
                      );
                    })}
                  </g>
                );
              })}
            </svg>

            {ticketTiers.map((tier) => {
              const draft = zones[tier.id];
              if (!draft || draft.shapes.length === 0) return null;
              return draft.shapes.map((shape, idx) => {
                const [cx, cy] = computePrimitiveCenter(shape);
                return (
                  <span
                    key={`editor-label-${tier.id}-${idx}`}
                    style={{ left: `${cx}%`, top: `${cy}%` }}
                    className="pointer-events-none absolute max-w-[30%] -translate-x-1/2 -translate-y-1/2 truncate rounded px-1.5 py-0.5 text-[11px] font-bold leading-tight text-white [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]"
                  >
                    {tier.name}
                  </span>
                );
              });
            })}
          </div>
        </div>

        <SeatMapZoneSidebar
          ticketTiers={ticketTiers}
          zones={zones}
          activeTierId={activeTierId}
          activeDraft={activeDraft}
          saving={saving}
          onSelectTier={(tier) => {
            setActiveTierId(tier.id);
            setHoveredShapeIdx(null);
          }}
          onHoverShape={setHoveredShapeIdx}
          onRemoveShape={(shapeIdx) => {
            if (!activeTierId) return;
            setHoveredShapeIdx(null);
            setZones((prev) => {
              const current = prev[activeTierId];
              if (!current) return prev;
              return {
                ...prev,
                [activeTierId]: {
                  ...current,
                  shapes: current.shapes.filter((_, idx) => idx !== shapeIdx),
                },
              };
            });
          }}
          onPickColor={(color) => {
            if (!activeTierId) return;
            setZones((prev) => {
              const current = prev[activeTierId] ?? { color, shapes: [] };
              return {
                ...prev,
                [activeTierId]: {
                  color,
                  shapes: current.shapes.map((shape) => ({ ...shape, color })),
                },
              };
            });
          }}
          onClearAll={() => {
            if (!activeTierId) return;
            setHoveredShapeIdx(null);
            setZones((prev) => {
              const current = prev[activeTierId] ?? {
                color: activeDraft.color,
                shapes: [],
              };
              return {
                ...prev,
                [activeTierId]: { ...current, shapes: [] },
              };
            });
          }}
        />
      </div>

      <DialogFooter className="pt-2">
        <Button
          type="button"
          variant="outline"
          disabled={saving}
          onClick={onClose}
        >
          Hủy
        </Button>
        <Button
          type="button"
          disabled={saving}
          onClick={() => void handleSave()}
        >
          {saving ? <Loader2 className="size-4 animate-spin" /> : null}
          Lưu vùng sơ đồ
        </Button>
      </DialogFooter>
    </>
  );
}

export function SeatMapZoneEditorDialog({
  open,
  eventId,
  imageUrl,
  ticketTiers,
  onOpenChange,
  onSaved,
  onApplyDraft,
}: SeatMapZoneEditorDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-x-hidden overflow-y-auto sm:max-w-5xl">
        <DialogHeader className="min-w-0 pr-6">
          <DialogTitle>Khoanh vùng sơ đồ tương tác</DialogTitle>
          <DialogDescription>
            Chọn hạng vé, sau đó bấm trực tiếp vào từng cụm ghế trên ảnh để gắn
            1 hoặc nhiều vùng cùng loại (tối đa {SEAT_MAP_MAX_SHAPES_PER_TIER}{' '}
            vùng/hạng).
          </DialogDescription>
        </DialogHeader>
        {open ? (
          <SeatMapZoneEditorBody
            key={`${eventId ?? 'draft'}-${imageUrl}-${ticketTiers.length}`}
            eventId={eventId}
            imageUrl={imageUrl}
            ticketTiers={ticketTiers}
            onClose={() => onOpenChange(false)}
            onSaved={onSaved}
            onApplyDraft={onApplyDraft}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
