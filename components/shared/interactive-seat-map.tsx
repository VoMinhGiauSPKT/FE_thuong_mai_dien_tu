'use client';

import { cn } from 'cn';
import * as React from 'react';
import { FallbackImage } from '@/components/shared/fallback-image';
import { formatCurrencyVnd } from '@/lib/format';
import {
  computePrimitiveCenter,
  computeShapeCenter,
  formatSvgPoints,
  getSeatMapPrimitives,
  isValidSeatMapShape,
} from '@/lib/seat-map-geometry';
import type {
  SeatMapPrimitiveShape,
  SeatMapShape,
  TicketTier,
} from '@/types/ticket';

export {
  computePrimitiveCenter,
  computeShapeCenter,
  formatSvgPoints,
  getSeatMapPrimitives,
  isValidSeatMapShape,
};

export function hasInteractiveZones(ticketTiers?: TicketTier[]): boolean {
  return Boolean(ticketTiers?.some((tier) => isValidSeatMapShape(tier.mapShape)));
}

export function renderSeatMapSvgShape(
  shape: SeatMapPrimitiveShape,
  commonProps: React.SVGProps<SVGPolygonElement> &
    React.SVGProps<SVGRectElement> &
    React.SVGProps<SVGEllipseElement>,
) {
  if (shape.type === 'rect') {
    return (
      <rect
        x={shape.x}
        y={shape.y}
        width={shape.width}
        height={shape.height}
        rx={0.5}
        {...commonProps}
      />
    );
  }
  if (shape.type === 'ellipse') {
    return (
      <ellipse
        cx={shape.cx}
        cy={shape.cy}
        rx={shape.rx}
        ry={shape.ry}
        {...commonProps}
      />
    );
  }
  return <polygon points={formatSvgPoints(shape.points)} {...commonProps} />;
}

interface InteractiveSeatMapProps {
  imageUrl: string;
  alt: string;
  ticketTiers: TicketTier[];
  selectedQuantities?: Record<number, number>;
  highlightedTierId?: number | null;
  interactive?: boolean;
  salesClosed?: boolean;
  className?: string;
  imgClassName?: string;
  onSelectTier?: (tier: TicketTier) => void;
  onHoverTier?: (tierId: number | null) => void;
}

export function InteractiveSeatMap({
  imageUrl,
  alt,
  ticketTiers,
  selectedQuantities = {},
  highlightedTierId = null,
  interactive = true,
  salesClosed = false,
  className,
  imgClassName,
  onSelectTier,
  onHoverTier,
}: InteractiveSeatMapProps) {
  const [internalHoverId, setInternalHoverId] = React.useState<number | null>(
    null,
  );
  const activeTierId = highlightedTierId ?? internalHoverId;

  const zonedTiers = React.useMemo(
    () =>
      ticketTiers.filter(
        (tier): tier is TicketTier & { mapShape: SeatMapShape } =>
          isValidSeatMapShape(tier.mapShape),
      ),
    [ticketTiers],
  );

  const activeTier = React.useMemo(
    () => zonedTiers.find((tier) => tier.id === activeTierId) ?? null,
    [zonedTiers, activeTierId],
  );

  const tooltipPos = React.useMemo(() => {
    if (!activeTier) return null;
    const [cx, cy] = computeShapeCenter(activeTier.mapShape);
    const showBelow = cy < 48;
    return {
      left: `${Math.min(78, Math.max(22, cx))}%`,
      top: showBelow ? `${Math.min(92, cy + 6)}%` : `${Math.max(8, cy - 6)}%`,
      showBelow,
    };
  }, [activeTier]);

  function setHover(tierId: number | null) {
    setInternalHoverId(tierId);
    onHoverTier?.(tierId);
  }

  return (
    <div className={cn('relative w-full', className)}>
      <div className="relative w-full overflow-hidden rounded-lg">
        <FallbackImage
          src={imageUrl}
          alt={alt}
          className={cn('block h-auto w-full select-none', imgClassName)}
        />

        {zonedTiers.length > 0 ? (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full"
          role="group"
          aria-label={`Sơ đồ tương tác ${alt}`}
          onMouseLeave={() => setHover(null)}
        >
          {zonedTiers.map((tier) => {
            const isSoldOut = tier.availableQuantity <= 0;
            const isDisabled = !interactive || salesClosed || isSoldOut;
            const selectedQty = selectedQuantities[tier.id] ?? 0;
            const isHighlighted = activeTierId === tier.id;
            const fillColor = isSoldOut ? '#64748B' : tier.mapShape.color;
            const fillOpacity = 1;
            const strokeColor = isHighlighted
              ? '#FFFFFF'
              : isSoldOut
                ? '#475569'
                : '#FFFFFF';

            const primitives = getSeatMapPrimitives(tier.mapShape);
            const shapeProps: React.SVGProps<SVGPolygonElement> &
              React.SVGProps<SVGRectElement> &
              React.SVGProps<SVGEllipseElement> = {
              fill: fillColor,
              fillOpacity,
              stroke: strokeColor,
              strokeWidth: isHighlighted ? 1.5 : selectedQty > 0 ? 1.1 : 0.7,
              style: isHighlighted
                ? { filter: 'brightness(1.12)' }
                : selectedQty > 0
                  ? { filter: 'brightness(1.04)' }
                  : undefined,
              strokeDasharray: isSoldOut ? '1.8 1.2' : undefined,
              vectorEffect: 'non-scaling-stroke',
              className: cn(
                'transition-all duration-150 outline-none',
                isDisabled
                  ? 'cursor-not-allowed'
                  : 'cursor-pointer focus:stroke-white',
              ),
              onMouseEnter: () => setHover(tier.id),
              onFocus: () => setHover(tier.id),
              onBlur: () => setHover(null),
              onClick: () => {
                if (!isDisabled) {
                  onSelectTier?.(tier);
                }
              },
              onKeyDown: (e) => {
                if (!isDisabled && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  onSelectTier?.(tier);
                }
              },
            };

            return (
              <g key={tier.id}>
                {primitives.map((primitive, idx) => (
                  <React.Fragment key={`${tier.id}-${idx}`}>
                    {renderSeatMapSvgShape(primitive, {
                      ...shapeProps,
                      role: interactive && idx === 0 ? 'button' : undefined,
                      tabIndex:
                        interactive && !isDisabled && idx === 0 ? 0 : -1,
                      'aria-label':
                        idx === 0
                          ? `${tier.name} - ${formatCurrencyVnd(tier.price)} - ${
                              isSoldOut
                                ? 'Hết vé'
                                : `Còn ${tier.availableQuantity} chỗ`
                            }`
                          : undefined,
                    })}
                  </React.Fragment>
                ))}
              </g>
            );
          })}
        </svg>
      ) : null}

      {zonedTiers.map((tier) => {
        const selectedQty = selectedQuantities[tier.id] ?? 0;
        const primitives = getSeatMapPrimitives(tier.mapShape);
        const largestCenter = computeShapeCenter(tier.mapShape);
        return primitives.map((primitive, idx) => {
          const [cx, cy] = computePrimitiveCenter(primitive);
          const isMainBadge =
            Math.abs(cx - largestCenter[0]) < 0.01 &&
            Math.abs(cy - largestCenter[1]) < 0.01;
          return (
            <div
              key={`label-${tier.id}-${idx}`}
              style={{ left: `${cx}%`, top: `${cy}%` }}
              className="pointer-events-none absolute flex max-w-[30%] -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 text-center"
            >
              <span className="max-w-full truncate rounded px-1 py-0.5 text-[10px] font-bold leading-none text-white sm:text-[11px] [text-shadow:0_1px_3px_rgba(0,0,0,0.9)]">
                {tier.name}
              </span>
              {selectedQty > 0 && isMainBadge ? (
                <span className="rounded-full bg-slate-900/95 px-1.5 py-0.5 text-[9px] font-bold leading-none text-white shadow-sm ring-1 ring-white/80 sm:text-[10px]">
                  ×{selectedQty}
                </span>
              ) : null}
            </div>
          );
        });
      })}
      </div>

      {activeTier && tooltipPos ? (
        <div
          style={{ left: tooltipPos.left, top: tooltipPos.top }}
          className={cn(
            'pointer-events-none absolute z-20 w-max max-w-52 min-w-40 -translate-x-1/2 rounded-lg border border-border bg-popover/98 px-3 py-2 text-xs text-popover-foreground shadow-lg backdrop-blur-xs',
            tooltipPos.showBelow ? 'translate-y-0' : '-translate-y-full',
          )}
        >
          <div className="flex items-center gap-1.5">
            <span
              className="size-2.5 shrink-0 rounded-full"
              style={{
                backgroundColor:
                  activeTier.availableQuantity <= 0
                    ? '#64748B'
                    : activeTier.mapShape.color,
              }}
            />
            <p className="truncate font-semibold">{activeTier.name}</p>
          </div>
          <p className="mt-0.5 font-bold text-primary">
            {formatCurrencyVnd(activeTier.price)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {activeTier.availableQuantity <= 0
              ? 'Đã hết vé'
              : `Còn ${activeTier.availableQuantity} chỗ`}
            {(selectedQuantities[activeTier.id] ?? 0) > 0
              ? ` · Đang chọn ${selectedQuantities[activeTier.id]}`
              : ''}
          </p>
          {interactive && !salesClosed && activeTier.availableQuantity > 0 ? (
            <p className="mt-0.5 text-[10px] font-medium text-emerald-600">
              Bấm để chọn số lượng vé
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
