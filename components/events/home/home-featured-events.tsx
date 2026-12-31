import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { EventCard } from '@/components/events/event-card';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { EventItem } from '@/types/event';

interface HomeFeaturedEventsProps {
  events: EventItem[];
}

export function HomeFeaturedEvents({ events }: HomeFeaturedEventsProps) {
  const displayEvents = events.slice(0, 8);

  return (
    <section aria-label="Sự kiện nổi bật" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Sự kiện nổi bật
          </h2>
          <p className="text-sm text-muted-foreground">
            Các chương trình đang thu hút đông đảo người tham dự.
          </p>
        </div>

        <Link
          href="/events"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          Xem tất cả sự kiện
          <ArrowRight className="size-4" />
        </Link>
      </div>

      {displayEvents.length === 0 ? (
        <Card className="border-dashed py-12 text-center text-sm text-muted-foreground">
          Hiện chưa có sự kiện nổi bật.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {displayEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}

      <div className="flex justify-center pt-2">
        <Link
          href="/events"
          className={buttonVariants({
            variant: 'outline',
            size: 'lg',
            className:
              'h-11 border-primary/30 px-8 text-sm font-semibold text-primary hover:bg-secondary',
          })}
        >
          Xem tất cả sự kiện
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
