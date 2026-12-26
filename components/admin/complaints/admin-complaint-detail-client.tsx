'use client';

import { cn } from 'cn';
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  Clock3,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  MessageSquareWarning,
  Phone,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Tag,
  User,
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
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { SessionExpiredError } from '@/lib/api';
import {
  EVENT_STATUS_DISPLAY,
  MAX_COMPLAINT_REPLY_LENGTH,
} from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { complaintsService } from '@/services/complaints.service';
import { useAdminComplaintsStore } from '@/stores/admin-complaints.store';
import type {
  AdminComplaint,
  AdminComplaintHandleMode,
  AdminHandleStatus,
} from '@/types/complaint';

function AdminResolvedSummaryCard({ complaint }: { complaint: AdminComplaint }) {
  return (
    <Card>
      <CardHeader className="border-b border-border/60 pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="size-4 text-emerald-600" />
          Thông tin đã xử lý
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {complaint.intakeReply ? (
          <div className="space-y-1.5 rounded-lg border border-sky-200/80 bg-sky-50/50 p-3 text-xs">
            <p className="font-medium text-foreground">
              Phản hồi tiếp nhận trước đó
              {complaint.intakeRepliedAt ? (
                <span className="ml-1.5 font-normal text-muted-foreground">
                  · {formatDateTime(complaint.intakeRepliedAt)}
                </span>
              ) : null}
            </p>
            <p className="whitespace-pre-line text-foreground/90">
              {complaint.intakeReply}
            </p>
          </div>
        ) : null}

        <div className="space-y-1.5 rounded-lg border border-emerald-200/80 bg-emerald-50/50 p-3 text-xs">
          <p className="font-medium text-foreground">
            Phản hồi kết quả
            {complaint.adminRepliedAt ? (
              <span className="ml-1.5 font-normal text-muted-foreground">
                · {formatDateTime(complaint.adminRepliedAt)}
              </span>
            ) : null}
          </p>
          <p className="whitespace-pre-line text-foreground/90">
            {complaint.adminReply || '—'}
          </p>
        </div>

        <div className="flex justify-end border-t border-border/60 pt-4">
          <Link
            href="/admin/complaints"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-8 border-border bg-white px-2.5 text-xs whitespace-nowrap hover:bg-muted',
            )}
          >
            Quay lại
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function AdminHandleComplaintForm({
  complaint,
  mode,
  onUpdated,
}: {
  complaint: AdminComplaint;
  mode: AdminComplaintHandleMode;
  onUpdated: (nextComplaint: AdminComplaint) => void;
}) {
  const showResolveLayout =
    mode === 'resolve' || complaint.status === 'PROCESSING';
  const canIntake = complaint.status === 'PENDING' && mode === 'detail';

  const [adminReply, setAdminReply] = React.useState('');
  const [submittingStatus, setSubmittingStatus] =
    React.useState<AdminHandleStatus | null>(null);

  if (complaint.status === 'RESOLVED') {
    return <AdminResolvedSummaryCard complaint={complaint} />;
  }

  const busy = submittingStatus !== null;

  const previousIntakeReply =
    complaint.intakeReply ??
    (complaint.status === 'PROCESSING' ? complaint.adminReply : null);
  const previousIntakeTime =
    complaint.intakeRepliedAt ??
    (complaint.status === 'PROCESSING' ? complaint.adminRepliedAt : null);

  async function submitWithStatus(targetStatus: AdminHandleStatus) {
    const trimmedReply = adminReply.trim();

    if (targetStatus === 'RESOLVED' && !trimmedReply) {
      toast.error('Vui lòng nhập nội dung phản hồi kết quả');
      return;
    }

    setSubmittingStatus(targetStatus);
    try {
      const res = await complaintsService.handleAdminComplaint(complaint.id, {
        status: targetStatus,
        adminReply: trimmedReply || null,
      });
      toast.success(res.message);
      onUpdated(res.complaint);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể cập nhật xử lý khiếu nại',
      );
    } finally {
      setSubmittingStatus(null);
    }
  }

  return (
    <Card className={showResolveLayout ? undefined : 'h-full'}>
      <CardHeader className="border-b border-border/60 pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <ShieldCheck className="size-4 text-primary" />
          {showResolveLayout
            ? 'Phản hồi kết quả xử lý'
            : 'Phản hồi đơn khiếu nại'}
        </CardTitle>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-4">
        {showResolveLayout ? (
          <div className="space-y-1.5 rounded-lg border border-sky-200/80 bg-sky-50/50 p-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
                <Clock3 className="size-3.5 text-sky-600" />
                Phản hồi tiếp nhận trước đó
              </span>
              {previousIntakeTime ? (
                <span className="text-muted-foreground">
                  {formatDateTime(previousIntakeTime)}
                </span>
              ) : null}
            </div>
            {previousIntakeReply ? (
              <p className="whitespace-pre-line text-foreground/90">
                {previousIntakeReply}
              </p>
            ) : (
              <p className="text-muted-foreground">
                Chưa có phản hồi tiếp nhận trước đó.
              </p>
            )}
          </div>
        ) : null}

        <div
          className={
            showResolveLayout ? 'space-y-1.5' : 'flex flex-1 flex-col gap-1.5'
          }
        >
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="admin-complaint-reply">
              {showResolveLayout
                ? 'Phản hồi kết quả'
                : 'Phản hồi đơn khiếu nại'}
              {showResolveLayout ? (
                <span className="ml-1 text-destructive">*</span>
              ) : null}
            </Label>
            <span className="text-xs text-muted-foreground">
              {adminReply.length}/{MAX_COMPLAINT_REPLY_LENGTH}
            </span>
          </div>
          <Textarea
            id="admin-complaint-reply"
            rows={showResolveLayout ? 4 : 10}
            value={adminReply}
            disabled={busy}
            maxLength={MAX_COMPLAINT_REPLY_LENGTH}
            className={
              showResolveLayout
                ? 'min-h-28 [field-sizing:fixed] resize-y'
                : 'min-h-60 flex-1 [field-sizing:fixed] resize-y'
            }
            onChange={(e) => setAdminReply(e.target.value)}
            placeholder={
              showResolveLayout
                ? 'Ví dụ: Đã phối hợp cùng BTC xác nhận và hoàn tiền về tài khoản...'
                : 'Ví dụ: Đã tiếp nhận khiếu nại đang xử lý, hoặc nhập thẳng kết quả nếu chốt luôn...'
            }
          />
        </div>

        <div className="mt-auto flex flex-col-reverse gap-2 border-t border-border/60 pt-4 sm:flex-row sm:flex-nowrap sm:items-center sm:justify-end">
          <Link
            href="/admin/complaints"
            className={cn(
              buttonVariants({ variant: 'outline' }),
              'h-8 w-full border-border bg-white px-2.5 text-xs whitespace-nowrap hover:bg-muted sm:w-auto',
            )}
          >
            Quay lại
          </Link>

          {canIntake ? (
            <Button
              type="button"
              variant="default"
              className="h-8 w-full px-2.5 text-xs whitespace-nowrap sm:w-auto"
              disabled={busy}
              onClick={() => void submitWithStatus('PROCESSING')}
            >
              {submittingStatus === 'PROCESSING' ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : null}
              Lưu tiếp nhận xử lý
            </Button>
          ) : null}

          <Button
            type="button"
            variant="default"
            className="h-8 w-full px-2.5 text-xs whitespace-nowrap sm:w-auto"
            disabled={busy}
            onClick={() => void submitWithStatus('RESOLVED')}
          >
            {submittingStatus === 'RESOLVED' ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : null}
            Chốt hoàn thành xử lý
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function AdminComplaintDetailClient({
  complaintId,
  mode,
}: {
  complaintId: number;
  mode: AdminComplaintHandleMode;
}) {
  const isValidId = Number.isInteger(complaintId) && complaintId > 0;
  const setActiveComplaintLabel = useAdminComplaintsStore(
    (state) => state.setActiveComplaintLabel,
  );

  const [complaint, setComplaint] = React.useState<AdminComplaint | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã khiếu nại không hợp lệ',
  );
  const [reloadTick, setReloadTick] = React.useState(0);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await complaintsService.getAdminComplaintById(complaintId);
        if (!ignore) {
          setComplaint(data);
          setActiveComplaintLabel(`#${data.id} · ${data.title}`);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải chi tiết khiếu nại';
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
      setActiveComplaintLabel(null);
    };
  }, [complaintId, isValidId, reloadTick, setActiveComplaintLabel]);

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-9 w-48" />
        <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(27.5rem,5fr)]">
          <div className="min-w-0 space-y-4">
            <Skeleton className="h-64 w-full rounded-xl" />
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-44 w-full rounded-xl" />
            </div>
          </div>
          <div className="min-w-0">
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/complaints"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <ArrowLeft className="size-4" />
          Danh sách khiếu nại
        </Link>

        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <p className="text-sm font-medium text-destructive">
              {error ?? 'Không tìm thấy khiếu nại'}
            </p>
            {isValidId ? (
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

  const event = complaint.event;
  const organizer = event?.organizer;
  const complainer = complaint.complainer;
  const eventStatusDisplay = event
    ? EVENT_STATUS_DISPLAY[event.status]
    : undefined;

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/complaints"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <ArrowLeft className="size-4" />
            Danh sách khiếu nại
          </Link>

          <span className="font-mono text-sm font-medium text-muted-foreground">
            #{complaint.id}
          </span>
          <ComplaintStatusBadge status={complaint.status} />
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock3 className="size-3.5" />
            Gửi lúc {formatDateTime(complaint.createdAt)}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setReloadTick((prev) => prev + 1)}
          >
            <RefreshCw className="size-4" />
            Làm mới
          </Button>
        </div>
      </div>

      <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(27.5rem,5fr)]">
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader className="border-b border-border/60 pb-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {event?.category ? (
                    <Badge variant="outline">
                      <Tag className="size-3" />
                      {event.category.name}
                    </Badge>
                  ) : null}
                  <ComplaintTierBadges
                    attendedTiers={complaint.attendedTiers}
                  />
                </div>
                <CardTitle className="flex items-start gap-2 text-lg leading-snug">
                  <MessageSquareWarning className="mt-1 size-5 shrink-0 text-primary" />
                  <span>{complaint.title}</span>
                </CardTitle>
              </div>
            </CardHeader>

            <CardContent className="space-y-5 pt-5">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  Nội dung khiếu nại từ khách hàng
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                  {complaint.content}
                </p>
              </div>

              {complaint.imageUrl ? (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Ảnh minh chứng đính kèm
                  </p>
                  <ComplaintImageBox imageUrl={complaint.imageUrl} />
                </div>
              ) : null}

              <ComplaintRepliesSection
                status={complaint.status}
                adminReply={complaint.adminReply}
                adminRepliedAt={complaint.adminRepliedAt}
                showPendingPlaceholder
              />
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader className="border-b border-border/60 pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <Building2 className="size-4 text-primary" />
                  Bên Nhà tổ chức &amp; Sự kiện
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3.5 pt-4 text-xs">
                <div className="space-y-1.5">
                  <p className="font-medium text-muted-foreground">
                    Nhà tổ chức (BTC)
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    {organizer?.organizationName ||
                      organizer?.fullName ||
                      'Nhà tổ chức'}
                  </p>
                  {organizer?.fullName ? (
                    <p className="flex items-center gap-1.5 text-muted-foreground">
                      <User className="size-3.5 shrink-0" />
                      <span>Đại diện: {organizer.fullName}</span>
                    </p>
                  ) : null}
                  {organizer?.email ? (
                    <p className="flex items-center gap-1.5 text-muted-foreground">
                      <Mail className="size-3.5 shrink-0" />
                      <span className="break-all">{organizer.email}</span>
                    </p>
                  ) : null}
                  {organizer?.phone ? (
                    <p className="flex items-center gap-1.5 text-muted-foreground">
                      <Phone className="size-3.5 shrink-0" />
                      <span>{organizer.phone}</span>
                    </p>
                  ) : null}
                </div>

                {event ? (
                  <div className="space-y-2 border-t border-border/60 pt-3">
                    <p className="font-medium text-muted-foreground">Sự kiện</p>
                    <div className="flex items-start gap-2.5">
                      <div className="size-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted/30">
                        <FallbackImage
                          src={event.bannerUrl}
                          alt={event.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="line-clamp-2 font-semibold text-foreground">
                          {event.title}
                        </p>
                        {eventStatusDisplay ? (
                          <Badge
                            variant="outline"
                            className={eventStatusDisplay.className}
                          >
                            {eventStatusDisplay.label}
                          </Badge>
                        ) : null}
                      </div>
                    </div>

                    <div className="space-y-1 text-muted-foreground">
                      <p className="flex items-center gap-1.5">
                        <CalendarClock className="size-3.5 shrink-0 text-primary" />
                        <span>{formatDateTime(event.startTime)}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin className="size-3.5 shrink-0 text-primary" />
                        <span>
                          {event.venueName}, {event.city}
                        </span>
                      </p>
                    </div>
                  </div>
                ) : null}

                {organizer || event ? (
                  <div className="flex flex-wrap gap-2 border-t border-border/60 pt-3">
                    {organizer ? (
                      <Link
                        href={`/admin/organizers/${organizer.id}?returnTo=${encodeURIComponent(`/admin/complaints/${complaint.id}`)}`}
                        className={buttonVariants({
                          variant: 'outline',
                          size: 'xs',
                        })}
                      >
                        Hồ sơ BTC
                        <ExternalLink className="size-3" />
                      </Link>
                    ) : null}
                    {event ? (
                      <Link
                        href={`/admin/events/${event.id}`}
                        className={buttonVariants({
                          variant: 'outline',
                          size: 'xs',
                        })}
                      >
                        Chi tiết sự kiện
                        <ExternalLink className="size-3" />
                      </Link>
                    ) : null}
                  </div>
                ) : null}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b border-border/60 pb-3">
                <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                  <User className="size-4 text-primary" />
                  Người gửi khiếu nại
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 pt-4 text-xs">
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-foreground">
                    {complainer?.fullName ?? 'Người tham dự'}
                  </p>
                  {complainer?.email ? (
                    <p className="flex items-center gap-1.5 text-muted-foreground">
                      <Mail className="size-3.5 shrink-0" />
                      <span className="break-all">{complainer.email}</span>
                    </p>
                  ) : null}
                  {complainer?.phone ? (
                    <p className="flex items-center gap-1.5 text-muted-foreground">
                      <Phone className="size-3.5 shrink-0" />
                      <span>{complainer.phone}</span>
                    </p>
                  ) : null}
                </div>

                <div className="space-y-1.5 border-t border-border/60 pt-3">
                  <p className="font-medium text-muted-foreground">
                    Hạng vé đã check-in khiếu nại
                  </p>
                  <ComplaintTierBadges
                    attendedTiers={complaint.attendedTiers}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="min-w-0">
          <AdminHandleComplaintForm
            key={`${complaint.id}-${complaint.status}-${complaint.updatedAt}-${mode}`}
            complaint={complaint}
            mode={mode}
            onUpdated={(next) => {
              setComplaint(next);
              setActiveComplaintLabel(`#${next.id} · ${next.title}`);
            }}
          />
        </div>
      </div>
    </div>
  );
}
