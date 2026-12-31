'use client';

import { Loader2, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import * as React from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import {
  type CropAreaPixels,
  EVENT_MEDIA_ASPECT_RATIO,
} from '@/lib/image-crop';

interface ImageCropDialogProps {
  open: boolean;
  imageSrc: string | null;
  aspect?: number;
  title?: string;
  description?: string;
  processing?: boolean;
  onCancel: () => void;
  onConfirm: (cropArea: CropAreaPixels) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.05;

function ImageCropBody({
  imageSrc,
  aspect,
  processing,
  onCancel,
  onConfirm,
}: {
  imageSrc: string;
  aspect: number;
  processing: boolean;
  onCancel: () => void;
  onConfirm: (cropArea: CropAreaPixels) => void;
}) {
  const [crop, setCrop] = React.useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = React.useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] =
    React.useState<CropAreaPixels | null>(null);

  const handleCropComplete = React.useCallback(
    (_croppedArea: Area, areaPixels: Area) => {
      setCroppedAreaPixels(areaPixels);
    },
    [],
  );

  const handleReset = React.useCallback(() => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  }, []);

  const handleAdjustZoom = React.useCallback((delta: number) => {
    setZoom((prev) =>
      Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Number((prev + delta).toFixed(2)))),
    );
  }, []);

  return (
    <>
      <div className="space-y-4">
        <div className="relative h-72 w-full overflow-hidden rounded-lg bg-slate-950 sm:h-96">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            minZoom={MIN_ZOOM}
            maxZoom={MAX_ZOOM}
            showGrid
            objectFit="contain"
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={handleCropComplete}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={processing || zoom <= MIN_ZOOM}
              onClick={() => handleAdjustZoom(-0.15)}
              aria-label="Thu nhỏ"
            >
              <ZoomOut className="size-4" />
            </Button>

            <Slider
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={ZOOM_STEP}
              value={[zoom]}
              disabled={processing}
              onValueChange={(nextValue) => {
                const nextZoom = Array.isArray(nextValue)
                  ? nextValue[0]
                  : nextValue;
                if (typeof nextZoom === 'number') {
                  setZoom(nextZoom);
                }
              }}
              aria-label="Mức phóng to ảnh"
              className="flex-1"
            />

            <Button
              type="button"
              variant="outline"
              size="icon-sm"
              disabled={processing || zoom >= MAX_ZOOM}
              onClick={() => handleAdjustZoom(0.15)}
              aria-label="Phóng to"
            >
              <ZoomIn className="size-4" />
            </Button>

            <span className="w-11 shrink-0 text-right text-xs font-medium tabular-nums text-muted-foreground">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={
              processing || (crop.x === 0 && crop.y === 0 && zoom === 1)
            }
            onClick={handleReset}
          >
            <RotateCcw className="size-3.5" />
            Đặt lại
          </Button>
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={processing}
          onClick={onCancel}
        >
          Hủy
        </Button>
        <Button
          type="button"
          disabled={processing || !croppedAreaPixels}
          onClick={() => {
            if (croppedAreaPixels) {
              onConfirm(croppedAreaPixels);
            }
          }}
        >
          {processing ? <Loader2 className="size-4 animate-spin" /> : null}
          Áp dụng &amp; Tải lên
        </Button>
      </DialogFooter>
    </>
  );
}

export function ImageCropDialog({
  open,
  imageSrc,
  aspect = EVENT_MEDIA_ASPECT_RATIO,
  title = 'Chọn vùng cắt ảnh (16:9)',
  description = 'Kéo ảnh để chọn đúng vị trí hiển thị và điều chỉnh mức phóng to trước khi tải lên.',
  processing = false,
  onCancel,
  onConfirm,
}: ImageCropDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !processing) {
          onCancel();
        }
      }}
    >
      <DialogContent className="sm:max-w-2xl" showCloseButton={!processing}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {open && imageSrc ? (
          <ImageCropBody
            key={imageSrc}
            imageSrc={imageSrc}
            aspect={aspect}
            processing={processing}
            onCancel={onCancel}
            onConfirm={onConfirm}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
