'use client';

import { Building2, CalendarDays, MapPin } from 'lucide-react';
import Link from 'next/link';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Badge } from '@/components/ui/badge';
import { formatDateTime } from '@/lib/format';
import type { EventItem } from '@/types/event';

export function EventCard({ event }: { event: EventItem }) {
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted">
        <FallbackImage
          src={event.bannerUrl}
          alt={event.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {event.category ? (
          <Badge className="absolute top-3 left-3 bg-background/90 text-foreground backdrop-blur">
            {event.category.name}
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-2">
          <h3 className="line-clamp-2 text-base font-semibold tracking-tight text-foreground group-hover:text-primary">
            {event.title}
          </h3>

          <div className="space-y-1 text-xs text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5 shrink-0 text-primary" />
              <span className="truncate">{formatDateTime(event.startTime)}</span>
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="size-3.5 shrink-0 text-primary" />
              <span className="truncate">
                {event.venueName} • {event.city}
              </span>
            </p>
          </div>
        </div>

        {event.organizer?.organizationName ? (
          <div className="flex items-center gap-1.5 border-t border-border pt-2.5 text-xs text-muted-foreground">
            <Building2 className="size-3.5 shrink-0" />
            <span className="truncate">{event.organizer.organizationName}</span>
          </div>
        ) : null}
      </div>
    </Link>
  );
}

