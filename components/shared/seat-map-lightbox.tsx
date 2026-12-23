'use client';

import { FallbackImage } from '@/components/shared/fallback-image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface SeatMapLightboxProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  imageUrl?: string | null;
  title?: string;
}

export function SeatMapLightbox({
  open,
  onOpenChange,
  imageUrl,
  title = 'Ảnh sơ đồ vùng vé',
}: SeatMapLightboxProps) {
  if (!imageUrl) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[75vh] overflow-auto rounded-lg border border-border bg-muted/20 p-2">
          <FallbackImage
            src={imageUrl}
            alt={title}
            className="mx-auto max-h-[70vh] w-auto rounded-md object-contain"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
