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
import { analyticsService } from '@/services/analytics.service';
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
      onClick={() =>
        analyticsService.trackEvent({
          eventName: 'CLICK_CTA',
          eventId: event.id,
          eventSlug: event.slug,
          elementKey: 'hero_banner',
        })
      }
      className="group relative block aspect-video w-full overflow-hidden rounded-xl border border-border/60 bg-muted md:aspect-[21/9] lg:max-h-[460px]"
    >
      <FallbackImage
        src={event.bannerUrl}
        alt={event.title}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

      {event.category && visual ? (
        <Badge
          variant="outline"
          className={cn(
            'absolute top-3 left-3 border px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-xs sm:top-4 sm:left-4',
            visual.badgeClass,
          )}
        >
          {event.category.name}
        </Badge>
      ) : null}

      <div className="absolute inset-x-0 bottom-0 space-y-1 p-4 text-white sm:space-y-1.5 sm:p-6 lg:p-8">
        <h2 className="line-clamp-2 max-w-3xl text-lg leading-snug font-bold tracking-tight drop-shadow-xs sm:text-2xl lg:text-3xl">
          {event.title}
        </h2>
        <p className="truncate text-xs text-white/85 drop-shadow-xs sm:text-sm">
          {formatShortDate(event.startTime)} • {event.city}
        </p>
      </div>
    </Link>
  );
}

function HeroBannerTrack({
  events,
  delayMs,
}: {
  events: EventItem[];
  delayMs: number;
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

        {hasMultiple ? (
          <>
            <CarouselPrevious className="left-2 size-8 border-white/25 bg-black/45 text-white backdrop-blur-xs hover:bg-black/70 hover:text-white sm:left-3 sm:size-10" />
            <CarouselNext className="right-2 size-8 border-white/25 bg-black/45 text-white backdrop-blur-xs hover:bg-black/70 hover:text-white sm:right-3 sm:size-10" />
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
      <section>
        <Skeleton className="aspect-video w-full rounded-xl md:aspect-[21/9] lg:max-h-[460px]" />
      </section>
    );
  }

  if (events.length === 0) {
    return (
      <Card className="border-[#0088FF]/30 bg-gradient-to-br from-[#0B2E63] via-[#0B4A99] to-[#0088FF] px-6 py-10 text-white sm:px-10 sm:py-12">
        <div className="max-w-xl space-y-3">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Khám phá sự kiện và đặt vé nhanh
          </h1>
          <p className="text-sm text-[#CBD5E1]">
            Âm nhạc, workshop, hội thảo và check-in QR tiện lợi.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              href="/events"
              className={buttonVariants({
                size: 'lg',
                className: 'bg-cta text-cta-foreground hover:bg-cta-hover',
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

  const featuredSlice = events.slice(0, 5);

  return (
    <section aria-label="Sự kiện nổi bật">
      <HeroBannerTrack events={featuredSlice} delayMs={5000} />
    </section>
  );
}
