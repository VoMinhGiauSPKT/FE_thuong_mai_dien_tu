'use client';

import { cn } from 'cn';
import { Camera, Check, Loader2, MessageSquareWarning } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { ComplaintImageBox } from '@/components/shared/complaint-shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useImageUpload } from '@/hooks/use-image-upload';
import { SessionExpiredError } from '@/lib/api';
import {
  MAX_COMPLAINT_CONTENT_LENGTH,
  MAX_COMPLAINT_TITLE_LENGTH,
  MIN_COMPLAINT_CONTENT_LENGTH,
  MIN_COMPLAINT_TITLE_LENGTH,
} from '@/lib/constants';
import { complaintsService } from '@/services/complaints.service';
import type {
  CustomerComplaint,
  CustomerComplaintEventItem,
  UsedTicketTierSummary,
} from '@/types/complaint';

function resolveInitialSelectedTierIds(
  usedTiers: UsedTicketTierSummary[],
  existingComplaint: CustomerComplaint | null,
): number[] {
  if (!existingComplaint) {
    return usedTiers.map((tier) => tier.id);
  }

  const usedIds = new Set(usedTiers.map((tier) => tier.id));
  const matched = existingComplaint.attendedTiers
    .map((tier) => tier.tierId)
    .filter((id): id is number => id !== null && usedIds.has(id));
  return matched.length > 0 ? matched : usedTiers.map((tier) => tier.id);
}

export function ComplaintFormPanel({
  item,
  existingComplaint,
  isEditing,
  onCancelEdit,
  onSaved,
}: {
  item: CustomerComplaintEventItem;
  existingComplaint: CustomerComplaint | null;
  isEditing: boolean;
  onCancelEdit: () => void;
  onSaved: () => void;
}) {
  const usedTiers = item.usedTiers;
  const [title, setTitle] = React.useState(
    () => existingComplaint?.title ?? '',
  );
  const [content, setContent] = React.useState(
    () => existingComplaint?.content ?? '',
  );
  const [selectedTierIds, setSelectedTierIds] = React.useState<number[]>(() =>
    resolveInitialSelectedTierIds(usedTiers, existingComplaint),
  );
  const [imageUrl, setImageUrl] = React.useState<string | null>(
    () => existingComplaint?.imageUrl ?? null,
  );
  const [submitting, setSubmitting] = React.useState(false);

  const { uploading: uploadingImage, uploadFile } = useImageUpload({
    uploader: complaintsService.uploadComplaintImage,
  });

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const busy = submitting || uploadingImage;

  const toggleTier = (tierId: number) => {
    const next = selectedTierIds.includes(tierId)
      ? selectedTierIds.filter((id) => id !== tierId)
      : [...selectedTierIds, tierId];
    setSelectedTierIds(next);
    if (next.length === 0) {
      toast.warning(
        'Vui lòng giữ chọn ít nhất 1 hạng vé liên quan đến khiếu nại',
      );
    }
  };

  async function handleSelectImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    await uploadFile(file, {
      onUploaded: (url) => setImageUrl(url),
      successMessage: 'Đã tải ảnh minh chứng lên thành công',
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (trimmedTitle.length < MIN_COMPLAINT_TITLE_LENGTH) {
      toast.error(
        `Tiêu đề khiếu nại cần tối thiểu ${MIN_COMPLAINT_TITLE_LENGTH} ký tự`,
      );
      return;
    }

    if (trimmedContent.length < MIN_COMPLAINT_CONTENT_LENGTH) {
      toast.error(
        `Nội dung khiếu nại cần tối thiểu ${MIN_COMPLAINT_CONTENT_LENGTH} ký tự`,
      );
      return;
    }

    if (selectedTierIds.length === 0) {
      toast.error('Vui lòng chọn ít nhất 1 hạng vé liên quan đến khiếu nại');
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && existingComplaint) {
        const res = await complaintsService.updateMyComplaint(
          existingComplaint.id,
          {
            title: trimmedTitle,
            content: trimmedContent,
            selectedTierIds,
            imageUrl,
          },
        );
        toast.success(res.message);
      } else {
        const res = await complaintsService.createComplaint({
          eventId: item.eventId,
          title: trimmedTitle,
          content: trimmedContent,
          selectedTierIds,
          imageUrl: imageUrl ?? undefined,
        });
        toast.success(res.message);
      }
      onSaved();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể lưu khiếu nại',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card size="sm">
      <CardHeader className="border-b border-border/60">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageSquareWarning className="size-4 text-primary" />
          {isEditing ? 'Chỉnh sửa khiếu nại' : 'Gửi khiếu nại'}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label>Hạng vé liên quan (chọn ít nhất 1)</Label>
              {selectedTierIds.length === 0 ? (
                <span className="text-xs text-amber-600">
                  Vui lòng tích ít nhất 1 hạng vé
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-2">
              {usedTiers.map((tier) => {
                const active = selectedTierIds.includes(tier.id);
                return (
                  <button
                    key={tier.id}
                    type="button"
                    role="checkbox"
                    aria-checked={active}
                    disabled={busy}
                    onClick={() => toggleTier(tier.id)}
                    className={cn(
                      'inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                      active
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-background text-muted-foreground hover:bg-muted',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-4 shrink-0 items-center justify-center rounded border transition-colors',
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-muted-foreground/40 bg-background',
                      )}
                    >
                      {active ? <Check className="size-3" /> : null}
                    </span>
                    <span>
                      {tier.name} ({tier.count} vé đã check-in)
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="complaint-title">Tiêu đề khiếu nại</Label>
              <span className="text-xs text-muted-foreground">
                {title.length}/{MAX_COMPLAINT_TITLE_LENGTH}
              </span>
            </div>
            <Input
              id="complaint-title"
              value={title}
              disabled={busy}
              maxLength={MAX_COMPLAINT_TITLE_LENGTH}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Sự cố check-in, sai hạng vé hoặc cần hỗ trợ..."
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="complaint-content">Nội dung chi tiết</Label>
              <span className="text-xs text-muted-foreground">
                {content.length}/{MAX_COMPLAINT_CONTENT_LENGTH}
              </span>
            </div>
            <Textarea
              id="complaint-content"
              rows={5}
              value={content}
              disabled={busy}
              maxLength={MAX_COMPLAINT_CONTENT_LENGTH}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Mô tả rõ sự cố và yêu cầu hỗ trợ để Quản trị viên xem xét xử lý..."
            />
          </div>

          <div className="space-y-2.5">
            <Label>Ảnh minh chứng (tối đa 1 ảnh)</Label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleSelectImage}
            />

            <div className="flex flex-wrap items-center gap-3">
              {imageUrl ? (
                <ComplaintImageBox
                  imageUrl={imageUrl}
                  disabled={busy}
                  onRemove={() => setImageUrl(null)}
                />
              ) : null}

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
              >
                {uploadingImage ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Camera className="size-4" />
                )}
                {imageUrl ? 'Thay ảnh khác' : 'Tải ảnh minh chứng'}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Hỗ trợ JPG, PNG, WEBP, GIF dung lượng tối đa 5MB.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border/60 pt-4">
            {isEditing ? (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={onCancelEdit}
              >
                Hủy chỉnh sửa
              </Button>
            ) : null}
            <Button type="submit" disabled={busy}>
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : null}
              {isEditing ? 'Lưu thay đổi' : 'Gửi khiếu nại'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
