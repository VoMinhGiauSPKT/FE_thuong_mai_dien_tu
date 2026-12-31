'use client';

import { Crop, ImagePlus, Loader2, Trash2 } from 'lucide-react';
import * as React from 'react';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function EventBannerCard({
  previewSrc,
  uploading,
  disabled,
  onFileSelect,
  onRecrop,
  onRemove,
}: {
  previewSrc: string;
  uploading: boolean;
  disabled: boolean;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRecrop?: () => void;
  onRemove: () => void;
}) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Ảnh Banner sự kiện</CardTitle>
        {previewSrc ? (
          <CardAction>
            <div className="flex flex-wrap items-center gap-2">
              {onRecrop ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={disabled}
                  onClick={onRecrop}
                >
                  <Crop className="size-4" />
                  Cắt ảnh
                </Button>
              ) : null}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus className="size-4" />
                Đổi ảnh
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                onClick={onRemove}
              >
                <Trash2 className="size-4 text-destructive" />
                Xóa ảnh
              </Button>
            </div>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        <input
          ref={fileInputRef}
          id="event-banner-file"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={onFileSelect}
          disabled={disabled}
        />

        {previewSrc ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted/30">
            <FallbackImage
              src={previewSrc}
              alt="Xem trước banner"
              className="h-full w-full object-cover"
            />
            {uploading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/75 backdrop-blur-xs">
                <Loader2 className="size-6 animate-spin text-primary" />
                <span className="text-xs font-medium">
                  Đang tải ảnh lên Cloudinary...
                </span>
              </div>
            ) : null}
          </div>
        ) : (
          <button
            type="button"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center transition-colors hover:border-primary/50 hover:bg-muted/40 disabled:pointer-events-none disabled:opacity-50"
          >
            {uploading ? (
              <Loader2 className="size-6 animate-spin text-primary" />
            ) : (
              <ImagePlus className="size-8 text-muted-foreground" />
            )}
            <div className="space-y-0.5">
              <p className="text-sm font-medium text-foreground">
                Chọn ảnh banner từ thiết bị
              </p>
              <p className="text-xs text-muted-foreground">
                Tỷ lệ chuẩn 16:9 (tự mở khung cắt nếu khác tỷ lệ) • JPG, PNG,
                WEBP, GIF (tối đa 5MB)
              </p>
            </div>
          </button>
        )}
      </CardContent>
    </Card>
  );
}
