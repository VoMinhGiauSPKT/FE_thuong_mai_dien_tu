'use client';

import {
  ArrowLeft,
  CalendarClock,
  MapPin,
  RotateCcw,
  Tag,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { ComplaintDetailSection } from '@/components/profile/complaints/complaint-detail-section';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { complaintsService } from '@/services/complaints.service';
import { useProfileComplaintsStore } from '@/stores/profile-complaints.store';
import type { CustomerComplaintEventItem } from '@/types/complaint';

export function CustomerComplaintWorkspace({
  eventId,
}: {
  eventId: number;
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

      <ComplaintDetailSection
        item={item}
        complaint={item.complaint}
        onRefresh={() => setReloadTick((prev) => prev + 1)}
      />
    </div>
  );
}
