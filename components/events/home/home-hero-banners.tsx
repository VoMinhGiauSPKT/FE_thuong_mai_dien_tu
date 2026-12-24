'use client';

import { cn } from 'cn';
import { format } from 'date-fns';
import Autoplay from 'embla-carousel-autoplay';
import { ArrowRight, CalendarDays, MapPin, Sparkles } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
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
      className="group relative block aspect-video w-full overflow-hidden rounded-2xl border border-border bg-slate-900"
    >
      <FallbackImage
        src={event.bannerUrl}
        alt={event.title}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />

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

      <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-4 text-white sm:p-5">
        <h2 className="line-clamp-2 text-base leading-snug font-bold tracking-tight drop-shadow-xs sm:text-lg">
          {event.title}
        </h2>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-200">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="size-3.5 text-orange-300" />
            {formatShortDate(event.startTime)}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5 text-orange-300" />
            <span className="max-w-44 truncate">{event.city}</span>
          </span>
        </div>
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
            <CarouselPrevious className="left-3 hidden size-9 border-white/25 bg-slate-950/45 text-white backdrop-blur-xs hover:bg-slate-950/70 hover:text-white md:inline-flex" />
            <CarouselNext className="right-3 hidden size-9 border-white/25 bg-slate-950/45 text-white backdrop-blur-xs hover:bg-slate-950/70 hover:text-white md:inline-flex" />
          </>
        ) : null}
      </Carousel>

      {hasMultiple ? (
        <div className="mt-2.5 flex items-center justify-center gap-1.5">
          {events.map((event, idx) => (
            <button
              key={event.id}
              type="button"
              aria-label={`Chuyển tới banner ${idx + 1}`}
              onClick={() => api?.scrollTo(idx)}
              className={cn(
                'h-1.5 rounded-full transition-all',
                selectedIndex === idx
                  ? 'w-6 bg-primary'
                  : 'w-1.5 bg-border hover:bg-muted-foreground/50',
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
        <Skeleton className="aspect-video w-full rounded-2xl" />
        <Skeleton className="hidden aspect-video w-full rounded-2xl md:block" />
      </section>
    );
  }

  if (events.length === 0) {
    return (
      <section className="rounded-2xl border border-border bg-gradient-to-br from-[#EEF2FF] via-card to-[#FFF7ED] px-5 py-8 sm:px-10 sm:py-12">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-card px-3 py-1 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" />
            Nền tảng sự kiện &amp; đặt vé trực tuyến
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
            Khám phá sự kiện nổi bật và đặt vé nhanh chóng
          </h1>
          <p className="text-sm leading-relaxed text-body sm:text-base">
            Tìm kiếm đêm nhạc, workshop, hội thảo theo danh mục, thành phố và
            trải nghiệm thanh toán VietQR, soát vé QR tiện lợi.
          </p>
          <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap">
            <Link
              href="/events"
              className={buttonVariants({
                size: 'lg',
                className: 'h-11 justify-center px-5',
              })}
            >
              Khám phá sự kiện
              <ArrowRight className="size-4" />
            </Link>
            {isOrganizer ? (
              <Link
                href="/organizer"
                className={buttonVariants({
                  size: 'lg',
                  className:
                    'h-11 justify-center bg-cta px-5 text-cta-foreground hover:bg-cta-hover',
                })}
              >
                Vào giao diện tổ chức
              </Link>
            ) : null}
          </div>
        </div>
      </section>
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
      {/* Điện thoại: 1 carousel full-width vuốt mượt */}
      <div className="md:hidden">
        <HeroBannerTrack
          events={featuredSlice}
          delayMs={4500}
          showDesktopArrows={false}
        />
      </div>

      {/* Desktop: 2 carousel song song 50/50 */}
      <div className="hidden gap-4 md:grid md:grid-cols-2 lg:gap-5">
        <HeroBannerTrack events={leftTrack} delayMs={5000} />
        <HeroBannerTrack events={rightTrack} delayMs={5800} />
      </div>
    </section>
  );
}
