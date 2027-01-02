'use client';

import { X, ZoomIn } from 'lucide-react';
import * as React from 'react';
import { FallbackImage } from '@/components/shared/fallback-image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export function EvidenceImageBox({
  imageUrl,
  alt = 'Ảnh minh chứng',
  dialogTitle = 'Ảnh minh chứng',
  onRemove,
  disabled = false,
}: {
  imageUrl: string | null | undefined;
  alt?: string;
  dialogTitle?: string;
  onRemove?: () => void;
  disabled?: boolean;
}) {
  const [openZoom, setOpenZoom] = React.useState(false);

  if (!imageUrl) return null;

  return (
    <>
      <div className="relative inline-block">
        <button
          type="button"
          onClick={() => setOpenZoom(true)}
          aria-label={`Phóng to ${alt.toLowerCase()}`}
          className="group relative size-24 overflow-hidden rounded-lg border border-border bg-muted/30 transition-opacity hover:opacity-95 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:size-28"
        >
          <FallbackImage
            src={imageUrl}
            alt={alt}
            className="h-full w-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100">
            <ZoomIn className="size-4 text-white" />
          </span>
        </button>

        {onRemove ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onRemove}
            aria-label={`Gỡ ${alt.toLowerCase()}`}
            className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-sm transition-colors hover:bg-destructive hover:text-destructive-foreground disabled:opacity-50"
          >
            <X className="size-3" />
          </button>
        ) : null}
      </div>

      <Dialog open={openZoom} onOpenChange={setOpenZoom}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-sm font-medium">
              {dialogTitle}
            </DialogTitle>
          </DialogHeader>
          <div className="flex max-h-[72vh] items-center justify-center overflow-hidden rounded-lg bg-muted/20 p-2">
            <FallbackImage
              src={imageUrl}
              alt={`${alt} phóng to`}
              className="max-h-[66vh] w-auto rounded-md object-contain"
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
