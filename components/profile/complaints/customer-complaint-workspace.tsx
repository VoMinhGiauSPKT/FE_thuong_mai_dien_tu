'use client';

import { cn } from 'cn';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  CalendarClock,
  Camera,
  Check,
  Loader2,
  MapPin,
  MessageSquareWarning,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Tag,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import {
  ComplaintImageBox,
  ComplaintRepliesSection,
  ComplaintStatusBadge,
  ComplaintTierBadges,
} from '@/components/shared/complaint-shared';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { SessionExpiredError } from '@/lib/api';
import {
  MAX_COMPLAINT_CONTENT_LENGTH,
  MAX_COMPLAINT_TITLE_LENGTH,
  MIN_COMPLAINT_CONTENT_LENGTH,
  MIN_COMPLAINT_TITLE_LENGTH,
} from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { validateUploadImageFile } from '@/lib/upload';
import { complaintsService } from '@/services/complaints.service';
import { useProfileComplaintsStore } from '@/stores/profile-complaints.store';
import type {
  ComplaintTarget,
  CustomerComplaint,
  CustomerComplaintEventItem,
  UsedTicketTierSummary,
} from '@/types/complaint';

const TARGET_CHANNEL_META: Record<
  ComplaintTarget,
  {
    tabLabel: string;
    createTitle: string;
    editTitle: string;
    helperNote: string;
    titlePlaceholder: string;
    contentPlaceholder: string;
    lockedMessage: string;
  }
> = {
  ORGANIZER: {
    tabLabel: 'Khiếu nại Nhà tổ chức',
    createTitle: 'Gửi khiếu nại tới Nhà tổ chức',
    editTitle: 'Chỉnh sửa khiếu nại gửi Nhà tổ chức',
    helperNote:
      'Gửi trực tiếp tới Nhà tổ chức về vấn đề gặp phải tại sự kiện (ví dụ: ghế hư, chỗ ngồi bốc mùi, âm thanh, vệ sinh...). Quản trị viên không xem khiếu nại này.',
    titlePlaceholder:
      'Ví dụ: Ghế ngồi khu VIP bị hư hoặc khu vực ngồi có mùi khó chịu...',
    contentPlaceholder:
      'Mô tả rõ vị trí, vấn đề gặp phải tại sự kiện để Nhà tổ chức tiếp nhận và phản hồi...',
    lockedMessage:
      'Khiếu nại đã được Nhà tổ chức phản hồi xử lý nên không thể chỉnh sửa hoặc xóa.',
  },
  ADMIN: {
    tabLabel: 'Khiếu nại Quản trị viên',
    createTitle: 'Gửi khiếu nại tới Quản trị viên',
    editTitle: 'Chỉnh sửa khiếu nại gửi Quản trị viên',
    helperNote:
      'Gửi riêng tới Quản trị viên hệ thống để kiểm tra và xử lý. Nhà tổ chức không xem khiếu nại này.',
    titlePlaceholder:
      'Ví dụ: Ban tổ chức từ chối hỗ trợ sai cam kết vé hoặc cần hỗ trợ hoàn tiền...',
    contentPlaceholder:
      'Mô tả rõ sự cố, bằng chứng và yêu cầu hỗ trợ để Quản trị viên xem xét xử lý...',
    lockedMessage:
      'Khiếu nại đã được Quản trị viên tiếp nhận hoặc đã xử lý nên không thể chỉnh sửa hoặc xóa.',
  },
};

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

function ComplaintFormPanel({
  target,
  item,
  existingComplaint,
  isEditing,
  onCancelEdit,
  onSaved,
}: {
  target: ComplaintTarget;
  item: CustomerComplaintEventItem;
  existingComplaint: CustomerComplaint | null;
  isEditing: boolean;
  onCancelEdit: () => void;
  onSaved: () => void;
}) {
  const channelMeta = TARGET_CHANNEL_META[target];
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
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const busy = submitting || uploadingImage;
  const titleInputId = `complaint-title-${target.toLowerCase()}`;
  const contentInputId = `complaint-content-${target.toLowerCase()}`;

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
    if (!file) return;

    const validationError = validateUploadImageFile(file);
    if (validationError) {
      toast.error(validationError);
      e.target.value = '';
      return;
    }

    setUploadingImage(true);
    try {
      const uploaded = await complaintsService.uploadComplaintImage(file);
      setImageUrl(uploaded.url);
      toast.success('Đã tải ảnh minh chứng lên thành công');
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể tải ảnh lên',
      );
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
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
          target,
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
          {isEditing ? channelMeta.editTitle : channelMeta.createTitle}
        </CardTitle>
        <p className="text-xs text-muted-foreground">{channelMeta.helperNote}</p>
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
              <Label htmlFor={titleInputId}>Tiêu đề khiếu nại</Label>
              <span className="text-xs text-muted-foreground">
                {title.length}/{MAX_COMPLAINT_TITLE_LENGTH}
              </span>
            </div>
            <Input
              id={titleInputId}
              value={title}
              disabled={busy}
              maxLength={MAX_COMPLAINT_TITLE_LENGTH}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={channelMeta.titlePlaceholder}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor={contentInputId}>Nội dung chi tiết</Label>
              <span className="text-xs text-muted-foreground">
                {content.length}/{MAX_COMPLAINT_CONTENT_LENGTH}
              </span>
            </div>
            <Textarea
              id={contentInputId}
              rows={5}
              value={content}
              disabled={busy}
              maxLength={MAX_COMPLAINT_CONTENT_LENGTH}
              onChange={(e) => setContent(e.target.value)}
              placeholder={channelMeta.contentPlaceholder}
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

function ComplaintTargetSection({
  target,
  item,
  complaint,
  onRefresh,
}: {
  target: ComplaintTarget;
  item: CustomerComplaintEventItem;
  complaint: CustomerComplaint | null;
  onRefresh: () => void;
}) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const channelMeta = TARGET_CHANNEL_META[target];

  async function handleConfirmDelete() {
    if (!complaint) return;

    setDeleting(true);
    try {
      const res = await complaintsService.deleteMyComplaint(complaint.id);
      toast.success(res.message);
      setConfirmDelete(false);
      setIsEditing(false);
      onRefresh();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể xóa khiếu nại',
      );
    } finally {
      setDeleting(false);
    }
  }

  if (!complaint || isEditing) {
    return (
      <ComplaintFormPanel
        key={`${item.eventId}-${target}-${complaint?.id ?? 'new'}-${complaint?.updatedAt ?? 'none'}-${isEditing ? 'edit' : 'create'}`}
        target={target}
        item={item}
        existingComplaint={complaint}
        isEditing={isEditing}
        onCancelEdit={() => setIsEditing(false)}
        onSaved={() => {
          setIsEditing(false);
          onRefresh();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {complaint.isLocked ? (
        <Alert
          variant="destructive"
          className="border-destructive/30 bg-destructive/5"
        >
          <AlertTriangle className="size-4" />
          <AlertDescription className="text-xs font-medium">
            {channelMeta.lockedMessage}
          </AlertDescription>
        </Alert>
      ) : null}

      <Card size="sm">
        <CardHeader className="border-b border-border/60">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-base">{complaint.title}</CardTitle>
                <ComplaintStatusBadge
                  target={target}
                  status={complaint.status}
                  pendingLabel="Đã gửi"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Gửi lúc {formatDateTime(complaint.createdAt)}
                {complaint.updatedAt !== complaint.createdAt
                  ? ` · Cập nhật ${formatDateTime(complaint.updatedAt)}`
                  : ''}
              </p>
            </div>

            {complaint.canEdit || complaint.canDelete ? (
              <div className="flex flex-wrap items-center gap-2">
                {confirmDelete ? (
                  <>
                    <span className="text-xs font-medium text-destructive">
                      Xác nhận xóa khiếu nại này?
                    </span>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={deleting}
                      onClick={handleConfirmDelete}
                    >
                      {deleting ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : null}
                      Xác nhận xóa
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={deleting}
                      onClick={() => setConfirmDelete(false)}
                    >
                      Hủy
                    </Button>
                  </>
                ) : (
                  <>
                    {complaint.canEdit ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditing(true)}
                      >
                        <Pencil className="size-4" />
                        Chỉnh sửa
                      </Button>
                    ) : null}
                    {complaint.canDelete ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setConfirmDelete(true)}
                      >
                        <Trash2 className="size-4" />
                        Xóa
                      </Button>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <ComplaintTierBadges attendedTiers={complaint.attendedTiers} />

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              Nội dung khiếu nại
            </p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
              {complaint.content}
            </p>
          </div>

          {complaint.imageUrl ? (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Ảnh minh chứng
              </p>
              <ComplaintImageBox imageUrl={complaint.imageUrl} />
            </div>
          ) : null}

          <ComplaintRepliesSection
            target={target}
            status={complaint.status}
            organizerReply={complaint.organizerReply}
            organizerRepliedAt={complaint.organizerRepliedAt}
            adminReply={complaint.adminReply}
            adminRepliedAt={complaint.adminRepliedAt}
            showPendingPlaceholder
            isInProgress={complaint.status === 'PROCESSING'}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export function CustomerComplaintWorkspace({
  eventId,
  initialTarget = 'ORGANIZER',
}: {
  eventId: number;
  initialTarget?: ComplaintTarget;
}) {
  const isValidEventId = Number.isInteger(eventId) && eventId >= 1;
  const setActiveEventTitle = useProfileComplaintsStore(
    (state) => state.setActiveEventTitle,
  );

  const [item, setItem] = React.useState<CustomerComplaintEventItem | null>(
    null,
  );
  const [loading, setLoading] = React.useState(() => isValidEventId);
  const [error, setError] = React.useState<string | null>(() =>
    isValidEventId ? null : 'Mã sự kiện không hợp lệ',
  );
  const [reloadTick, setReloadTick] = React.useState(0);
  const [activeTarget, setActiveTarget] =
    React.useState<ComplaintTarget>(initialTarget);

  React.useEffect(() => {
    if (!isValidEventId) {
      return;
    }

    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const res = await complaintsService.getMyComplaintByEvent(eventId);
        if (!ignore) {
          setItem(res);
          setActiveEventTitle(res.event?.title ?? `Sự kiện #${res.eventId}`);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải thông tin khiếu nại';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadDetail();

    return () => {
      ignore = true;
      setActiveEventTitle(null);
    };
  }, [eventId, isValidEventId, reloadTick, setActiveEventTitle]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-9 w-44" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !item) {
    return (
      <div className="space-y-4">
        <Link
          href="/profile/complaints"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <ArrowLeft className="size-4" />
          Danh sách sự kiện
        </Link>
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <p className="text-sm font-medium text-destructive">
              {error ?? 'Không tìm thấy thông tin sự kiện'}
            </p>
            {isValidEventId ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setReloadTick((prev) => prev + 1)}
              >
                <RotateCcw className="size-4" />
                Thử lại
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </div>
    );
  }

  const event = item.event;

  return (
    <div className="max-w-4xl space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/profile/complaints"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <ArrowLeft className="size-4" />
          Danh sách sự kiện
        </Link>
      </div>

      <Card size="sm">
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="size-16 shrink-0 overflow-hidden rounded-lg border border-border bg-muted/30">
            <FallbackImage
              src={event?.bannerUrl}
              alt={event?.title ?? `Sự kiện #${item.eventId}`}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {event?.category ? (
                <Badge variant="outline">
                  <Tag className="size-3" />
                  {event.category.name}
                </Badge>
              ) : null}
              {event?.organizerName ? (
                <Badge variant="secondary">{event.organizerName}</Badge>
              ) : null}
            </div>

            <h1 className="text-base font-bold tracking-tight text-foreground">
              {event?.title ?? `Sự kiện #${item.eventId}`}
            </h1>

            {event ? (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <CalendarClock className="size-3.5 shrink-0 text-primary" />
                  {formatDateTime(event.startTime)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="size-3.5 shrink-0 text-primary" />
                  {event.venueName}, {event.city}
                </span>
              </div>
            ) : null}

            <p className="text-xs text-muted-foreground">
              Đã check-in {item.usedTicketsCount} vé:{' '}
              {item.usedTiers.map((tier) => tier.name).join(', ')}
            </p>
          </div>
        </CardContent>
      </Card>

      <Tabs
        value={activeTarget}
        onValueChange={(value) => {
          if (value === 'ORGANIZER' || value === 'ADMIN') {
            setActiveTarget(value);
          }
        }}
        className="space-y-3"
      >
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1 sm:w-fit">
          <TabsTrigger value="ORGANIZER" className="px-3 py-1.5">
            <Building2 className="size-4" />
            <span>Khiếu nại Nhà tổ chức</span>
            {item.organizerComplaint ? (
              <Badge
                variant="outline"
                className="ml-1 border-primary/30 bg-primary/10 px-1.5 py-0 text-[10px] text-primary"
              >
                {item.organizerComplaint.status === 'RESOLVED'
                  ? 'Đã xử lý'
                  : 'Đã gửi'}
              </Badge>
            ) : null}
          </TabsTrigger>

          <TabsTrigger value="ADMIN" className="px-3 py-1.5">
            <ShieldCheck className="size-4" />
            <span>Khiếu nại Quản trị viên</span>
            {item.adminComplaint ? (
              <Badge
                variant="outline"
                className="ml-1 border-primary/30 bg-primary/10 px-1.5 py-0 text-[10px] text-primary"
              >
                {item.adminComplaint.status === 'RESOLVED'
                  ? 'Đã xử lý'
                  : item.adminComplaint.status === 'PROCESSING'
                    ? 'Đang xử lý'
                    : 'Đã gửi'}
              </Badge>
            ) : null}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ORGANIZER">
          <ComplaintTargetSection
            target="ORGANIZER"
            item={item}
            complaint={item.organizerComplaint}
            onRefresh={() => setReloadTick((prev) => prev + 1)}
          />
        </TabsContent>

        <TabsContent value="ADMIN">
          <ComplaintTargetSection
            target="ADMIN"
            item={item}
            complaint={item.adminComplaint}
            onRefresh={() => setReloadTick((prev) => prev + 1)}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
