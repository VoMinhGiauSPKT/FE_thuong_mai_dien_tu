'use client';

import {
  ArrowLeft,
  Building2,
  Check,
  ExternalLink,
  Loader2,
  Mail,
  Phone,
  User,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { AdminEventTrackingTab } from '@/components/admin/events/admin-event-tracking-tab';
import { AdminTicketsTab } from '@/components/admin/events/admin-tickets-tab';
import { EventRejectDialog } from '@/components/admin/events/event-reject-dialog';
import { EventDetailOverview } from '@/components/shared/event-detail-overview';
import { EventExcelExportButton } from '@/components/shared/event-excel-export-button';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { eventsService } from '@/services/events.service';
import type { EventItem } from '@/types/event';

export function AdminEventDetailClient({ eventId }: { eventId: number }) {
  const router = useRouter();
  const isValidId = Number.isInteger(eventId) && eventId > 0;
  const [event, setEvent] = React.useState<EventItem | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã sự kiện không hợp lệ',
  );
  const [approving, setApproving] = React.useState(false);
  const [rejectOpen, setRejectOpen] = React.useState(false);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await eventsService.getAdminEventById(eventId);
        if (!ignore) {
          setEvent(data);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error ? err.message : 'Không thể tải chi tiết sự kiện';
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
    };
  }, [eventId, isValidId]);

  async function handleApprove() {
    if (!event) return;
    setApproving(true);
    try {
      const res = await eventsService.approveEvent(event.id);
      toast.success(res.message);
      router.push('/admin/events');
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể phê duyệt sự kiện',
      );
    } finally {
      setApproving(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Skeleton className="aspect-video w-full rounded-xl" />
            <Skeleton className="h-44 w-full rounded-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-44 w-full rounded-xl" />
            <Skeleton className="h-52 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto w-full max-w-lg rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm font-medium text-destructive">
          {error || 'Không tìm thấy sự kiện'}
        </p>
        <Link
          href="/admin/events"
          className={buttonVariants({
            variant: 'outline',
            size: 'sm',
            className: 'mt-4',
          })}
        >
          <ArrowLeft className="size-4" />
          Quay lại danh sách sự kiện
        </Link>
      </div>
    );
  }

  return (
    <>
      <EventDetailOverview
        event={event}
        backHref="/admin/events"
        ticketsContent={<AdminTicketsTab eventId={event.id} />}
        trackingContent={
          event.status === 'PUBLISHED' || event.status === 'COMPLETED' ? (
            <AdminEventTrackingTab eventId={event.id} />
          ) : undefined
        }
        organizerCard={
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Nhà tổ chức</CardTitle>
              {event.organizer?.id ? (
                <CardAction>
                  <Link
                    href={`/admin/organizers/${event.organizer.id}?returnTo=${encodeURIComponent(`/admin/events/${event.id}`)}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Xem hồ sơ
                    <ExternalLink className="size-3" />
                  </Link>
                </CardAction>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Tên tổ chức</p>
                  <p className="font-medium">
                    {event.organizer?.organizationName || 'Chưa cập nhật'}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    Người đại diện
                  </p>
                  <p className="font-medium">
                    {event.organizer?.fullName || 'Chưa cập nhật'}
                  </p>
                </div>
              </div>

              {event.organizer?.email ? (
                <div className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">Email</p>
                    <a
                      href={`mailto:${event.organizer.email}`}
                      className="block truncate font-medium text-primary hover:underline"
                      title={event.organizer.email}
                    >
                      {event.organizer.email}
                    </a>
                  </div>
                </div>
              ) : null}

              {event.organizer?.phone ? (
                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Số điện thoại
                    </p>
                    <a
                      href={`tel:${event.organizer.phone}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {event.organizer.phone}
                    </a>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        }
        actions={
          event.status === 'PENDING_APPROVAL' ? (
            <>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                disabled={approving}
                onClick={() => setRejectOpen(true)}
              >
                <X className="size-4" />
                Từ chối
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={approving}
                onClick={() => void handleApprove()}
              >
                {approving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Check className="size-4" />
                )}
                Phê duyệt
              </Button>
            </>
          ) : event.status !== 'REJECTED' ? (
            <EventExcelExportButton event={event} mode="admin" />
          ) : null
        }
      />

      <EventRejectDialog
        event={rejectOpen ? event : null}
        onClose={() => setRejectOpen(false)}
        onSuccess={() => router.push('/admin/events')}
      />
    </>
  );
}
