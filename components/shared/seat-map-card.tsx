'use client';

import { Crop, Expand, ImageOff, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import * as React from 'react';
import { FallbackImage } from '@/components/shared/fallback-image';
import {
  hasInteractiveZones,
  InteractiveSeatMap,
  isValidSeatMapShape,
} from '@/components/shared/interactive-seat-map';
import { SeatMapLightbox } from '@/components/shared/seat-map-lightbox';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import type { TicketTier } from '@/types/ticket';

interface SeatMapCardProps {
  title?: string;
  imageUrl?: string | null;
  editable?: boolean;
  uploading?: boolean;
  uploadingText?: string;
  disabled?: boolean;
  emptyText?: string;
  uploadPromptText?: string;
  uploadHintText?: string;
  footerNote?: string;
  inputId?: string;
  lightboxTitle?: string;
  ticketTiers?: TicketTier[];
  selectedQuantities?: Record<number, number>;
  highlightedTierId?: number | null;
  salesClosed?: boolean;
  headerExtraAction?: React.ReactNode;
  onSelectTier?: (tier: TicketTier) => void;
  onHoverTier?: (tierId: number | null) => void;
  onFileSelect?: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRecrop?: () => void;
  onRemove?: () => void;
}

export function SeatMapCard({
  title = 'Ảnh sơ đồ vùng',
  imageUrl,
  editable = false,
  uploading = false,
  uploadingText = 'Đang tải ảnh lên...',
  disabled = false,
  emptyText = 'Sự kiện chưa có ảnh sơ đồ vùng',
  uploadPromptText = 'Tải lên ảnh sơ đồ vùng',
  uploadHintText = 'Tỷ lệ 16:9 • JPG, PNG, WEBP, GIF (tối đa 5MB)',
  footerNote,
  inputId,
  lightboxTitle = 'Ảnh sơ đồ vùng sự kiện',
  ticketTiers = [],
  selectedQuantities = {},
  highlightedTierId = null,
  salesClosed = false,
  headerExtraAction,
  onSelectTier,
  onHoverTier,
  onFileSelect,
  onRecrop,
  onRemove,
}: SeatMapCardProps) {
  const [lightboxOpen, setLightboxOpen] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const hasImage = Boolean(imageUrl);
  const showInteractive = hasImage && hasInteractiveZones(ticketTiers);

  return (
    <>
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="whitespace-nowrap">{title}</CardTitle>
          {editable && hasImage && headerExtraAction ? (
            <CardAction className="shrink-0">{headerExtraAction}</CardAction>
          ) : !editable && hasImage ? (
            <CardAction className="shrink-0">
              <div className="flex items-center gap-1">
                {headerExtraAction}
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  onClick={() => setLightboxOpen(true)}
                >
                  <Expand className="size-3.5" />
                  Phóng to
                </Button>
              </div>
            </CardAction>
          ) : null}
        </CardHeader>

        <CardContent className="space-y-3">
          {editable ? (
            <input
              ref={fileInputRef}
              id={inputId}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              disabled={disabled || uploading}
              onChange={onFileSelect}
            />
          ) : null}

          {imageUrl ? (
            showInteractive ? (
              <div className="relative rounded-lg border border-border bg-muted/30">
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
                />
                {uploading ? (
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-background/75 backdrop-blur-xs">
                    <Loader2 className="size-6 animate-spin text-primary" />
                    <span className="text-xs font-medium">{uploadingText}</span>
                  </span>
                ) : null}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="group relative block aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted/30 text-left"
              >
                <FallbackImage
                  src={imageUrl}
                  alt={title}
                  className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-[1.01]"
                />
                {uploading ? (
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/75 backdrop-blur-xs">
                    <Loader2 className="size-6 animate-spin text-primary" />
                    <span className="text-xs font-medium">{uploadingText}</span>
                  </span>
                ) : null}
              </button>
            )
          ) : editable ? (
            <button
              type="button"
              disabled={disabled || uploading}
              onClick={() => fileInputRef.current?.click()}
              className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center transition-colors hover:border-primary/50 hover:bg-muted/40 disabled:pointer-events-none disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="size-6 animate-spin text-primary" />
              ) : (
                <ImagePlus className="size-7 text-muted-foreground" />
              )}
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-foreground">
                  {uploadPromptText}
                </p>
                <p className="text-xs text-muted-foreground">{uploadHintText}</p>
              </div>
            </button>
          ) : (
            <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center text-xs text-muted-foreground">
              <ImageOff className="size-6 text-muted-foreground/70" />
              <span>{emptyText}</span>
            </div>
          )}

          {editable && hasImage ? (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/25 p-1.5">
              <div className="flex items-center gap-1.5">
                {onRecrop ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    disabled={disabled || uploading}
                    onClick={onRecrop}
                  >
                    <Crop className="size-3.5" />
                    Cắt ảnh
                  </Button>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  size="xs"
                  disabled={disabled || uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus className="size-3.5" />
                  Đổi ảnh
                </Button>
              </div>
              {onRemove ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="xs"
                  disabled={disabled || uploading}
                  onClick={onRemove}
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-3.5 text-destructive" />
                  Xóa
                </Button>
              ) : null}
            </div>
          ) : null}

          {showInteractive ? (
            <div className="flex flex-wrap items-center gap-2">
              {ticketTiers
                .filter((tier) => isValidSeatMapShape(tier.mapShape))
                .map((tier) => (
                  <span
                    key={tier.id}
                    className="inline-flex items-center gap-1.5 rounded-md border border-border px-2 py-0.5 text-[11px] font-medium text-foreground"
                  >
                    <span
                      className="size-2.5 rounded-xs"
                      style={{
                        backgroundColor:
                          tier.availableQuantity <= 0
                            ? '#64748B'
                            : tier.mapShape?.color,
                      }}
                    />
                    {tier.name}
                  </span>
                ))}
            </div>
          ) : null}

          {footerNote ? (
            <p className="text-xs text-muted-foreground">{footerNote}</p>
          ) : null}
        </CardContent>
      </Card>

      <SeatMapLightbox
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        imageUrl={imageUrl}
        title={lightboxTitle}
        ticketTiers={ticketTiers}
        selectedQuantities={selectedQuantities}
        highlightedTierId={highlightedTierId}
        salesClosed={salesClosed}
        onSelectTier={onSelectTier}
        onHoverTier={onHoverTier}
      />
    </>
  );
}
