'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { FallbackImage } from '@/components/shared/fallback-image';
import type { EventItem } from '@/types/event';

interface HomePastMarqueeProps {
  events: EventItem[];
}

function buildFilledTrack(items: EventItem[], minLength: number): EventItem[] {
  if (items.length === 0) return [];
  const filled: EventItem[] = [];
  while (filled.length < minLength) {
    filled.push(...items);
  }
  return filled;
}

function MarqueeRow({
  items,
  direction,
}: {
  items: EventItem[];
  direction: 'left' | 'right';
}) {
  const baseTrack = buildFilledTrack(items, 8);
  const doubled = [...baseTrack, ...baseTrack];

  return (
    <div className="group/row relative overflow-hidden">
      <div
        className={
          direction === 'left'
            ? 'animate-eventhub-marquee-left flex w-max will-change-transform group-hover/row:[animation-play-state:paused]'
            : 'animate-eventhub-marquee-right flex w-max will-change-transform group-hover/row:[animation-play-state:paused]'
        }
      >
        {doubled.map((event, idx) => (
          <div
            key={`${direction}-${event.id}-${idx}`}
            className="w-48 shrink-0 pr-3 sm:w-64 sm:pr-4 lg:w-72"
          >
            <Link
              href={`/events/${event.slug}`}
              className="group/card relative block aspect-video w-full overflow-hidden rounded-xl border border-border bg-muted shadow-xs"
            >
              <FallbackImage
                src={event.bannerUrl}
                alt={event.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover/card:scale-105"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover/card:opacity-100">
                <p className="line-clamp-1 text-xs font-medium text-white">
                  {event.title}
                </p>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomePastMarquee({ events }: HomePastMarqueeProps) {
  if (events.length === 0) {
    return null;
  }

  const row1 =
    events.length >= 4
      ? events.filter((_, idx) => idx % 2 === 0)
      : events;
  const row2 =
    events.length >= 4
      ? events.filter((_, idx) => idx % 2 === 1)
      : [...events].reverse();

  return (
    <section aria-label="Sự kiện đã qua" className="space-y-4">
      <div className="mx-auto flex max-w-7xl items-end justify-between gap-2 px-4 sm:px-6">
        <div className="space-y-0.5">
          <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
            Sự kiện đã qua
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Những khoảnh khắc &amp; chương trình ấn tượng trên DGT Events.
          </p>
        </div>

        <Link
          href="/events"
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
        >
          Xem thêm
          <ArrowRight className="size-3.5 sm:size-4" />
        </Link>
      </div>

      <div className="relative space-y-3 sm:space-y-4">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-background to-transparent sm:w-16" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-background to-transparent sm:w-16" />

        <MarqueeRow items={row1} direction="left" />
        <MarqueeRow items={row2} direction="right" />
      </div>
    </section>
  );
}
