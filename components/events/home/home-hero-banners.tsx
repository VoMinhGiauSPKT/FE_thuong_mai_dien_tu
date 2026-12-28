'use client';

import { cn } from 'cn';
import { format } from 'date-fns';
import Autoplay from 'embla-carousel-autoplay';
import Link from 'next/link';
import * as React from 'react';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import { Skeleton } from '@/components/ui/skeleton';
import { getCategoryVisual } from '@/lib/category-theme';
import type { EventItem } from '@/types/event';

interface HomeHeroBannersProps {
  events: EventItem[];
  loading?: boolean;
  isOrganizer?: boolean;
}

function formatShortDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return format(date, 'dd/MM/yyyy');
}

function HeroSlideCard({ event }: { event: EventItem }) {
  const visual = event.category
    ? getCategoryVisual(
        event.category.slug,
        event.category.name,
        event.category.id,
      )
    : null;

  return (
    <Link
      href={`/events/${event.slug}`}
      className="group relative block aspect-video w-full overflow-hidden rounded-xl border border-primary/15 bg-[#1E1038]"
    >
      <FallbackImage
        src={event.bannerUrl}
        alt={event.title}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E1038]/90 via-[#1E1038]/25 to-transparent" />

      {event.category && visual ? (
        <Badge
          variant="outline"
          className={cn(
            'absolute top-3 left-3 border px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-xs',
            visual.badgeClass,
          )}
        >
          {event.category.name}
        </Badge>
      ) : null}

      <div className="absolute inset-x-0 bottom-0 space-y-1 p-4 text-white sm:p-5">
        <h2 className="line-clamp-2 text-base leading-snug font-bold tracking-tight sm:text-lg">
          {event.title}
        </h2>
        <p className="truncate text-xs text-purple-100/90">
          {formatShortDate(event.startTime)} • {event.city}
        </p>
      </div>
    </Link>
  );
}

function HeroBannerTrack({
  events,
  delayMs,
  showDesktopArrows = true,
}: {
  events: EventItem[];
  delayMs: number;
  showDesktopArrows?: boolean;
}) {
  const [api, setApi] = React.useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const hasMultiple = events.length > 1;
  const plugins = React.useMemo(
    () =>
      hasMultiple
        ? [
            Autoplay({
              delay: delayMs,
              stopOnInteraction: false,
              stopOnMouseEnter: true,
            }),
          ]
        : [],
    [hasMultiple, delayMs],
  );

  React.useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelectedIndex(api.selectedScrollSnap());
    api.on('select', onSelect);
    api.on('reInit', onSelect);
    return () => {
      api.off('select', onSelect);
      api.off('reInit', onSelect);
    };
  }, [api]);

  return (
    <div className="relative">
      <Carousel
        setApi={setApi}
        opts={{ loop: hasMultiple, align: 'start' }}
        plugins={plugins}
        className="w-full"
      >
        <CarouselContent className="-ml-0">
          {events.map((event) => (
            <CarouselItem key={event.id} className="pl-0">
              <HeroSlideCard event={event} />
            </CarouselItem>
          ))}
        </CarouselContent>

        {hasMultiple && showDesktopArrows ? (
          <>
            <CarouselPrevious className="left-3 hidden size-9 border-white/25 bg-[#1E1038]/55 text-white backdrop-blur-xs hover:bg-[#1E1038]/80 hover:text-white md:inline-flex" />
            <CarouselNext className="right-3 hidden size-9 border-white/25 bg-[#1E1038]/55 text-white backdrop-blur-xs hover:bg-[#1E1038]/80 hover:text-white md:inline-flex" />
          </>
        ) : null}
      </Carousel>

      {hasMultiple ? (
        <div className="mt-2.5 flex items-center justify-center gap-1.5">
          {events.map((event, idx) => (
            <button
              key={event.id}
              type="button"
              aria-label={`Banner ${idx + 1}`}
              onClick={() => api?.scrollTo(idx)}
              className={cn(
                'h-1.5 rounded-full transition-all',
                selectedIndex === idx
                  ? 'w-6 bg-primary'
                  : 'w-1.5 bg-primary/25 hover:bg-primary/50',
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function HomeHeroBanners({
  events,
  loading = false,
  isOrganizer = false,
}: HomeHeroBannersProps) {
  if (loading) {
    return (
      <section className="grid gap-4 md:grid-cols-2">
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="hidden aspect-video w-full rounded-xl md:block" />
      </section>
    );
  }

  if (events.length === 0) {
    return (
      <Card className="border-primary/20 bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#6D28D9] px-6 py-10 text-white sm:px-10 sm:py-12">
        <div className="max-w-xl space-y-3">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Khám phá sự kiện và đặt vé nhanh
          </h1>
          <p className="text-sm text-purple-100/90">
            Âm nhạc, workshop, hội thảo và check-in QR tiện lợi.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              href="/events"
              className={buttonVariants({
                variant: 'secondary',
                size: 'lg',
                className: 'bg-white text-primary hover:bg-purple-50',
              })}
            >
              Khám phá sự kiện
            </Link>
            {isOrganizer ? (
              <Link
                href="/organizer"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'lg',
                  className:
                    'border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white',
                })}
              >
                Giao diện tổ chức
              </Link>
            ) : null}
          </div>
        </div>
      </Card>
    );
  }

  if (events.length === 1) {
    return (
      <section>
        <div className="mx-auto max-w-4xl">
          <HeroSlideCard event={events[0]} />
        </div>
      </section>
    );
  }

  const featuredSlice = events.slice(0, 8);
  const leftTrack = featuredSlice.filter((_, idx) => idx % 2 === 0);
  const rightTrack = featuredSlice.filter((_, idx) => idx % 2 === 1);

  return (
    <section aria-label="Sự kiện nổi bật">
      <div className="md:hidden">
        <HeroBannerTrack
          events={featuredSlice}
          delayMs={4500}
          showDesktopArrows={false}
        />
      </div>

      <div className="hidden gap-4 md:grid md:grid-cols-2 lg:gap-5">
        <HeroBannerTrack events={leftTrack} delayMs={5000} />
        <HeroBannerTrack events={rightTrack} delayMs={5800} />
      </div>
    </section>
  );
}
