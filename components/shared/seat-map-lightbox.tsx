'use client';

import { FallbackImage } from '@/components/shared/fallback-image';
import {
  hasInteractiveZones,
  InteractiveSeatMap,
} from '@/components/shared/interactive-seat-map';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { TicketTier } from '@/types/ticket';

interface SeatMapLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl?: string | null;
  title?: string;
  ticketTiers?: TicketTier[];
  selectedQuantities?: Record<number, number>;
  highlightedTierId?: number | null;
  salesClosed?: boolean;
  onSelectTier?: (tier: TicketTier) => void;
  onHoverTier?: (tierId: number | null) => void;
}

export function SeatMapLightbox({
  open,
  onOpenChange,
  imageUrl,
  title = 'Ảnh sơ đồ vùng vé',
  ticketTiers = [],
  selectedQuantities = {},
  highlightedTierId = null,
  salesClosed = false,
  onSelectTier,
  onHoverTier,
}: SeatMapLightboxProps) {
  if (!imageUrl) return null;

  const isInteractive = hasInteractiveZones(ticketTiers);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[75vh] overflow-auto rounded-lg border border-border bg-muted/20 p-2">
          {isInteractive ? (
            <InteractiveSeatMap
              imageUrl={imageUrl}
              alt={title}
              ticketTiers={ticketTiers}
              selectedQuantities={selectedQuantities}
              highlightedTierId={highlightedTierId}
              interactive={Boolean(onSelectTier)}
              salesClosed={salesClosed}
              onSelectTier={onSelectTier}
              onHoverTier={onHoverTier}
              className="mx-auto max-w-full"
            />
          ) : (
            <FallbackImage
              src={imageUrl}
              alt={title}
              className="mx-auto max-h-[70vh] w-auto rounded-md object-contain"
            />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
