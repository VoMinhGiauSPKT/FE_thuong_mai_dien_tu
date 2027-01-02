'use client';

import { cn } from 'cn';
import {
  ArrowLeft,
  CalendarClock,
  ClipboardList,
  ImagePlus,
  Loader2,
  MapPin,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { EvidenceImageBox } from '@/components/shared/evidence-image-box';
import { StaffReportOrderPicker } from '@/components/staff/reports/staff-report-order-picker';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { useImageUpload } from '@/hooks/use-image-upload';
import { SessionExpiredError } from '@/lib/api';
import {
  MAX_STAFF_REPORT_NOTE_LENGTH,
  MIN_STAFF_REPORT_NOTE_LENGTH,
} from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { staffReportService } from '@/services/staff-report.service';
import type {
  StaffReportEventOption,
  StaffReportItem,
  StaffReportOrderOption,
} from '@/types/staff-report';

const MAX_SELECTED_ORDERS = 100;

export function StaffReportForm({
  initialEventId,
  existingReport,
  onSaved,
  onCancel,
}: {
  initialEventId?: number;
  existingReport?: StaffReportItem;
  onSaved?: (report: StaffReportItem) => void;
  onCancel?: () => void;
}) {
  const router = useRouter();
  const isEditing = Boolean(existingReport);

  const [events, setEvents] = React.useState<StaffReportEventOption[]>([]);
  const [loadingEvents, setLoadingEvents] = React.useState(!isEditing);
  const [selectedEventId, setSelectedEventId] = React.useState<number>(
    () => existingReport?.eventId ?? initialEventId ?? 0,
  );
  const [selectedOrderIds, setSelectedOrderIds] = React.useState<number[]>(() =>
    existingReport
      ? existingReport.orders
          .map((item) => item.id)
          .filter((id): id is number => id !== null)
      : [],
  );
  const [note, setNote] = React.useState(() => existingReport?.note ?? '');
  const [imageUrl, setImageUrl] = React.useState<string | null>(
    () => existingReport?.imageUrl ?? null,
  );
  const [submitting, setSubmitting] = React.useState(false);

  const { uploading: uploadingImage, uploadFile } = useImageUpload({
    uploader: staffReportService.uploadImage,
  });
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const busy = submitting || uploadingImage;

  React.useEffect(() => {
    if (isEditing) return;
    let ignore = false;

    async function loadEvents() {
      setLoadingEvents(true);
      try {
        const list = await staffReportService.getStaffEvents();
        if (!ignore) {
          setEvents(list);
          setSelectedEventId((prev) => {
            if (prev && list.some((e) => e.id === prev)) return prev;
            if (initialEventId && list.some((e) => e.id === initialEventId)) {
              return initialEventId;
            }
            return list[0]?.id ?? 0;
          });
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách sự kiện soát vé',
        );
      } finally {
        if (!ignore) setLoadingEvents(false);
      }
    }

    void loadEvents();
    return () => {
      ignore = true;
    };
  }, [initialEventId, isEditing]);

  function toggleOrder(order: StaffReportOrderOption) {
    setSelectedOrderIds((prev) => {
      if (prev.includes(order.id)) {
        return prev.filter((id) => id !== order.id);
      }
      if (prev.length >= MAX_SELECTED_ORDERS) {
        toast.warning(
          `Mỗi báo cáo chỉ gắn tối đa ${MAX_SELECTED_ORDERS} hóa đơn`,
        );
        return prev;
      }
      return [...prev, order.id];
    });
  }

  async function handleSelectImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    await uploadFile(file, {
      onUploaded: (url) => setImageUrl(url),
      successMessage: 'Đã tải ảnh đính kèm lên thành công',
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedNote = note.trim();

    if (!isEditing && !selectedEventId) {
      toast.error('Vui lòng chọn sự kiện soát vé');
      return;
    }
    if (trimmedNote.length < MIN_STAFF_REPORT_NOTE_LENGTH) {
      toast.error(
        `Ghi chú báo cáo cần tối thiểu ${MIN_STAFF_REPORT_NOTE_LENGTH} ký tự`,
      );
      return;
    }

    setSubmitting(true);
    try {
      if (isEditing && existingReport) {
        const res = await staffReportService.updateMyReport(existingReport.id, {
          orderIds: selectedOrderIds,
          note: trimmedNote,
          imageUrl,
        });
        toast.success(res.message);
        onSaved?.(res.report);
      } else {
        const res = await staffReportService.createReport({
          eventId: selectedEventId,
          orderIds: selectedOrderIds,
          note: trimmedNote,
          imageUrl: imageUrl ?? undefined,
        });
        toast.success(res.message);
        if (onSaved) {
          onSaved(res.report);
        } else {
          router.push(`/staff/reports/${res.report.id}`);
        }
      }
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Không thể lưu báo cáo');
    } finally {
      setSubmitting(false);
    }
  }

  const selectedEvent = isEditing
    ? existingReport?.event
    : events.find((e) => e.id === selectedEventId);
  const selectedEventLabel =
    selectedEvent?.title ??
    (isEditing ? `Sự kiện #${existingReport?.eventId}` : 'Chọn sự kiện');

  return (
    <div
      className={cn(
        'w-full min-w-0',
        isEditing ? '' : 'mx-auto max-w-5xl space-y-5 px-4 py-5 sm:px-6 sm:py-6',
      )}
    >
      {!isEditing ? (
        <div className="space-y-1">
          <Link
            href="/staff/reports"
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground hover:text-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            Danh sách báo cáo
          </Link>
          <div className="space-y-0.5">
            <h1 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground sm:text-xl">
              <ClipboardList className="size-5 shrink-0 text-primary" />
              <span>Tạo báo cáo</span>
            </h1>
            <p className="text-xs text-muted-foreground">
              Chọn sự kiện, tích các hóa đơn liên quan rồi ghi chú và đính kèm
              ảnh minh chứng gửi Nhà tổ chức.
            </p>
          </div>
        </div>
      ) : null}

      {loadingEvents ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="h-32 rounded-xl lg:col-span-7" />
          <Skeleton className="h-96 rounded-xl lg:col-span-5 lg:row-span-2" />
          <Skeleton className="h-72 rounded-xl lg:col-span-7" />
        </div>
      ) : !isEditing && events.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <ClipboardList className="size-9 text-muted-foreground/60" />
            <p className="text-sm font-medium text-foreground">
              Hiện chưa có sự kiện nào đang mở soát vé
            </p>
            <p className="max-w-md text-xs text-muted-foreground">
              Khi sự kiện của Nhà tổ chức được duyệt đăng (mở soát vé), bạn sẽ
              tạo được báo cáo tại đây.
            </p>
            <Link
              href="/staff/reports"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              Quay lại
            </Link>
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid min-w-0 items-start gap-5 lg:grid-cols-12">
            <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-1">
              <Card>
                <CardHeader className="border-b border-border/60 pb-3.5">
                  <CardTitle className="text-sm font-semibold sm:text-base">
                    {isEditing ? 'Chỉnh sửa báo cáo' : 'Sự kiện soát vé'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 pt-4">
                  {isEditing ? (
                    <Input
                      id="staff-report-event"
                      value={selectedEventLabel}
                      disabled
                      className="text-base sm:text-sm"
                    />
                  ) : (
                    <Select
                      value={selectedEventId ? String(selectedEventId) : ''}
                      onValueChange={(val) => {
                        const nextId = Number(val ?? 0);
                        setSelectedEventId(nextId);
                        setSelectedOrderIds([]);
                      }}
                    >
                      <SelectTrigger
                        id="staff-report-event"
                        className="h-10 w-full text-base sm:text-sm"
                      >
                        <SelectValue>{selectedEventLabel}</SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {events.map((ev) => (
                          <SelectItem key={ev.id} value={String(ev.id)}>
                            {ev.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}

                  {selectedEvent ? (
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarClock className="size-3.5 shrink-0 text-primary" />
                        {formatDateTime(selectedEvent.startTime)}
                      </span>
                      <span className="inline-flex min-w-0 items-center gap-1.5">
                        <MapPin className="size-3.5 shrink-0 text-primary" />
                        <span className="truncate">
                          {selectedEvent.venueName}, {selectedEvent.city}
                        </span>
                      </span>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            </div>

            <div className="min-w-0 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1">
              {selectedEventId ? (
                <StaffReportOrderPicker
                  key={selectedEventId}
                  eventId={selectedEventId}
                  selectedOrderIds={selectedOrderIds}
                  disabled={busy}
                  onToggle={toggleOrder}
                  onClear={() => setSelectedOrderIds([])}
                />
              ) : null}
            </div>

            <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-2">
              <Card>
                <CardHeader className="border-b border-border/60 pb-3.5">
                  <CardTitle className="text-sm font-semibold sm:text-base">
                    Ghi chú &amp; Minh chứng
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-5 pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="staff-report-note">
                        Ghi chú
                        <span className="ml-1 text-destructive">*</span>
                      </Label>
                      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                        {note.length}/{MAX_STAFF_REPORT_NOTE_LENGTH}
                      </span>
                    </div>
                    <Textarea
                      id="staff-report-note"
                      rows={5}
                      value={note}
                      disabled={busy}
                      maxLength={MAX_STAFF_REPORT_NOTE_LENGTH}
                      onChange={(e) => setNote(e.target.value)}
                      className="min-h-36 [field-sizing:fixed] resize-y text-base sm:text-sm"
                      placeholder="Mô tả rõ tình huống gặp phải (ví dụ: khách chuyển khoản nhưng chưa nhận vé, mất ghế, cần kiểm tra hóa đơn...)"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Hình ảnh minh chứng (tùy chọn, tối đa 1 ảnh)</Label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={handleSelectImage}
                    />

                    {imageUrl ? (
                      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border/80 bg-muted/20 p-3">
                        <EvidenceImageBox
                          imageUrl={imageUrl}
                          alt="Ảnh đính kèm báo cáo"
                          dialogTitle="Ảnh đính kèm báo cáo"
                          disabled={busy}
                          onRemove={() => setImageUrl(null)}
                        />
                        <div className="min-w-0 flex-1 space-y-2">
                          <p className="text-xs font-medium text-foreground">
                            Đã đính kèm hình ảnh minh chứng
                          </p>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={busy}
                            onClick={() => fileInputRef.current?.click()}
                          >
                            {uploadingImage ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <ImagePlus className="size-3.5" />
                            )}
                            Thay ảnh khác
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => fileInputRef.current?.click()}
                        className="flex w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-muted/15 px-4 py-7 text-center transition-colors hover:border-primary/60 hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {uploadingImage ? (
                          <Loader2 className="size-6 animate-spin text-primary" />
                        ) : (
                          <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <ImagePlus className="size-5" />
                          </span>
                        )}
                        <span className="text-sm font-medium text-foreground">
                          {uploadingImage
                            ? 'Đang tải ảnh lên...'
                            : 'Nhấn để tải ảnh minh chứng'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Hỗ trợ JPG, PNG, WEBP, GIF · Tối đa 5MB
                        </span>
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-border/60 pt-4 sm:flex-row sm:items-center sm:justify-end">
            {isEditing ? (
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={onCancel}
                className="w-full sm:w-auto"
              >
                Hủy chỉnh sửa
              </Button>
            ) : (
              <Link
                href="/staff/reports"
                className={buttonVariants({
                  variant: 'outline',
                  className: 'w-full sm:w-auto',
                })}
              >
                Hủy
              </Link>
            )}
            <Button
              type="submit"
              disabled={busy}
              className="w-full sm:w-auto sm:min-w-36"
            >
              {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
              {isEditing ? 'Lưu thay đổi' : 'Gửi báo cáo'}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
