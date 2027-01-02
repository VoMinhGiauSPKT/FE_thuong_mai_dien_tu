'use client';

import { ArrowLeft, ExternalLink, Pencil } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { OrganizerTicketsTab } from '@/components/organizer/events/organizer-tickets-tab';
import { EventDetailOverview } from '@/components/shared/event-detail-overview';
import { EventExcelExportButton } from '@/components/shared/event-excel-export-button';
import { EventOrdersTab } from '@/components/shared/event-orders-tab';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { eventsService } from '@/services/events.service';
import type { EventItem } from '@/types/event';

export function OrganizerEventDetailClient({ eventId }: { eventId: number }) {
  const isValidId = Number.isInteger(eventId) && eventId > 0;
  const [event, setEvent] = React.useState<EventItem | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã sự kiện không hợp lệ',
  );

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await eventsService.getOrganizerEventById(eventId);
        if (!ignore) {
          setEvent(data);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải chi tiết sự kiện';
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
            <Skeleton className="h-52 w-full rounded-xl" />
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
          href="/organizer/events"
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
    <EventDetailOverview
      event={event}
      backHref="/organizer/events"
      ticketsContent={
        <OrganizerTicketsTab
          eventId={event.id}
          eventStatus={event.status}
          onEventStatusChange={(nextStatus) =>
            setEvent((prev) =>
              prev
                ? {
                    ...prev,
                    status: nextStatus,
                    ...(nextStatus === 'PENDING_APPROVAL'
                      ? { approvedBy: null, rejectionReason: null }
                      : {}),
                  }
                : prev,
            )
          }
        />
      }
      ordersContent={
        event.status === 'PUBLISHED' || event.status === 'COMPLETED' ? (
          <EventOrdersTab mode="organizer" eventId={event.id} />
        ) : undefined
      }
      actions={
        <>
          <EventExcelExportButton event={event} mode="organizer" />

          {event.status === 'PUBLISHED' ? (
            <Link
              href={`/events/${event.slug}`}
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <ExternalLink className="size-4" />
              Xem trang công khai
            </Link>
          ) : null}

          {event.status === 'PENDING_APPROVAL' ||
          event.status === 'REJECTED' ? (
            <Link
              href={`/organizer/events/${event.id}/edit`}
              className={buttonVariants({ variant: 'default', size: 'sm' })}
            >
              <Pencil className="size-4" />
              {event.status === 'REJECTED'
                ? 'Chỉnh sửa & Gửi lại'
                : 'Chỉnh sửa sự kiện'}
            </Link>
          ) : null}
        </>
      }
    />
  );
}
