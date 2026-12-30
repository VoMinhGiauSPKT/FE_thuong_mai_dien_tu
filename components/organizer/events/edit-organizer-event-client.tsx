'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { EventForm } from '@/components/organizer/events/event-form';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { eventsService } from '@/services/events.service';
import type { EventItem } from '@/types/event';

export function EditOrganizerEventClient({ eventId }: { eventId: number }) {
  const isValidId = Number.isInteger(eventId) && eventId > 0;
  const [event, setEvent] = React.useState<EventItem | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã sự kiện không hợp lệ',
  );

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadEvent() {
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
            : 'Không thể tải thông tin sự kiện';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadEvent();

    return () => {
      ignore = true;
    };
  }, [eventId, isValidId]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <Skeleton className="aspect-video w-full rounded-xl" />
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-96 w-full rounded-xl" />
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

  if (event.status === 'PUBLISHED' || event.status === 'COMPLETED') {
    return (
      <div className="mx-auto w-full max-w-lg rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm font-medium text-foreground">
          {event.status === 'PUBLISHED'
            ? 'Sự kiện đã được phê duyệt, không thể chỉnh sửa'
            : 'Sự kiện đã kết thúc, không thể chỉnh sửa'}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Bạn vẫn có thể xem thông tin sự kiện ở trang chi tiết.
        </p>
        <Link
          href={`/organizer/events/${event.id}`}
          className={buttonVariants({
            variant: 'outline',
            size: 'sm',
            className: 'mt-4',
          })}
        >
          <ArrowLeft className="size-4" />
          Quay lại chi tiết sự kiện
        </Link>
      </div>
    );
  }

  return <EventForm initialEvent={event} />;
}
