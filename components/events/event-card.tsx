'use client';

import Link from 'next/link';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { getEventSaleStatus } from '@/lib/event-sale';
import { formatEventLongDate } from '@/lib/format';
import { analyticsService } from '@/services/analytics.service';
import type { EventItem } from '@/types/event';

interface EventCardProps {
  event: EventItem;
}

export function EventCard({ event }: EventCardProps) {
  const saleStatus = getEventSaleStatus(event);

  return (
    <Link
      href={`/events/${event.slug}`}
      onClick={() =>
        analyticsService.trackEvent({
          eventName: 'CLICK_CTA',
          eventId: event.id,
          eventSlug: event.slug,
          elementKey: 'event_card',
        })
      }
      className="group block h-full min-w-0"
    >
      <Card className="flex h-full flex-col gap-3 rounded-2xl bg-transparent p-3 ring-0 transition-all duration-200 hover:bg-card hover:shadow-lg hover:shadow-primary/10 hover:ring-1 hover:ring-primary/15">
        <div className="aspect-video w-full overflow-hidden rounded-xl bg-muted">
          <FallbackImage
            src={event.bannerUrl}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>

        <div className="flex flex-1 flex-col gap-1.5 px-0.5">
          <h3 className="line-clamp-2 text-[15px] leading-snug font-bold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-base">
            {event.title}
          </h3>

          <p className="text-sm text-foreground/85">
            {formatEventLongDate(event.startTime)}
          </p>

          <p className="truncate text-sm text-muted-foreground">{event.city}</p>

          <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-2">
            {event.category ? (
              <Badge
                variant="secondary"
                className="rounded-md bg-secondary px-2.5 py-0.5 text-xs font-semibold text-primary"
              >
                {event.category.name}
              </Badge>
            ) : null}

            {saleStatus === 'ONGOING' ? (
              <Badge
                variant="outline"
                className="rounded-md border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700"
              >
                Đang diễn ra
              </Badge>
            ) : saleStatus === 'ENDED' ? (
              <Badge
                variant="outline"
                className="rounded-md px-2 py-0.5 text-xs font-medium text-muted-foreground"
              >
                Đã kết thúc
              </Badge>
            ) : null}
          </div>
        </div>
      </Card>
    </Link>
  );
}
