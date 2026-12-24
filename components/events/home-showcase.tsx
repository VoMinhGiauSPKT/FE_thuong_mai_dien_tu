'use client';

import { ArrowRight, RotateCcw } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { EventCard } from '@/components/events/event-card';
import { HomeCategoryStrip } from '@/components/events/home/home-category-strip';
import { HomeHeroBanners } from '@/components/events/home/home-hero-banners';
import {
  HomeOrganizersSection,
  type OrganizerHighlight,
} from '@/components/events/home/home-organizers-section';
import { HomePartnerCta } from '@/components/events/home/home-partner-cta';
import { HomePastMarquee } from '@/components/events/home/home-past-marquee';
import { HomeSearchBar } from '@/components/events/home/home-search-bar';
import {
  HomeEventsGridSkeleton,
  HomeOrganizersSkeleton,
  HomePastMarqueeSkeleton,
} from '@/components/events/home/home-skeletons';
import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';
import { categoriesService } from '@/services/categories.service';
import { eventsService } from '@/services/events.service';
import { useAuthStore } from '@/stores/auth.store';
import type { Category } from '@/types/category';
import type { EventItem } from '@/types/event';

const POPULAR_CITIES = [
  'TP. Hồ Chí Minh',
  'Hà Nội',
  'Đà Nẵng',
  'Cần Thơ',
  'Hải Phòng',
  'Huế',
  'Đà Lạt',
] as const;

export function HomeShowcase() {
  const user = useAuthStore((state) => state.user);
  const isOrganizer = user?.role === 'ORGANIZER';

  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = React.useState(true);

  const [selectedCity, setSelectedCity] = React.useState('');
  const [activeCategorySlug, setActiveCategorySlug] = React.useState('');

  const [upcomingEvents, setUpcomingEvents] = React.useState<EventItem[]>([]);
  const [newestEvents, setNewestEvents] = React.useState<EventItem[]>([]);
  const [discoveredCities, setDiscoveredCities] = React.useState<string[]>([]);
  const [loadingEvents, setLoadingEvents] = React.useState(true);

  React.useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      setLoadingCategories(true);
      try {
        const data = await categoriesService.getPublicCategories();
        if (!ignore) {
          setCategories(data);
        }
      } catch {
        // Non-blocking
      } finally {
        if (!ignore) {
          setLoadingCategories(false);
        }
      }
    }

    void loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  React.useEffect(() => {
    let ignore = false;

    async function loadHomeEvents() {
      setLoadingEvents(true);
      try {
        const cityParam = selectedCity || undefined;
        const [upcomingRes, newestRes] = await Promise.all([
          eventsService.getPublicEvents({
            page: 1,
            perPage: 36,
            sort: 'startTime.asc',
            city: cityParam,
          }),
          eventsService.getPublicEvents({
            page: 1,
            perPage: 8,
            sort: 'createdAt.desc',
            city: cityParam,
          }),
        ]);

        if (!ignore) {
          setUpcomingEvents(upcomingRes.data);
          setNewestEvents(newestRes.data);

          if (!selectedCity) {
            const eventCities = upcomingRes.data
              .map((item) => item.city?.trim())
              .filter((city): city is string => Boolean(city));
            setDiscoveredCities(Array.from(new Set(eventCities)));
          }
        }
      } catch {
        if (!ignore) {
          setUpcomingEvents([]);
          setNewestEvents([]);
        }
      } finally {
        if (!ignore) {
          setLoadingEvents(false);
        }
      }
    }

    void loadHomeEvents();

    return () => {
      ignore = true;
    };
  }, [selectedCity]);

  const cities = React.useMemo(() => {
    const merged = new Set<string>([...discoveredCities, ...POPULAR_CITIES]);
    return Array.from(merged);
  }, [discoveredCities]);

  const heroEvents = React.useMemo(() => {
    const withBanner = upcomingEvents.filter((evt) => Boolean(evt.bannerUrl));
    return withBanner.length > 0 ? withBanner : upcomingEvents;
  }, [upcomingEvents]);

  const categorySections = React.useMemo(() => {
    if (categories.length === 0 || upcomingEvents.length === 0) return [];

    const bySlug = new Map<string, EventItem[]>();
    for (const evt of upcomingEvents) {
      const slug = evt.category?.slug;
      if (!slug) continue;
      const existing = bySlug.get(slug);
      if (existing) {
        existing.push(evt);
      } else {
        bySlug.set(slug, [evt]);
      }
    }

    return categories
      .map((category) => ({
        category,
        events: (bySlug.get(category.slug) ?? []).slice(0, 8),
      }))
      .filter((group) => group.events.length > 0)
      .slice(0, 4);
  }, [categories, upcomingEvents]);

  const organizers = React.useMemo<OrganizerHighlight[]>(() => {
    const map = new Map<number, OrganizerHighlight>();
    for (const evt of upcomingEvents) {
      const org = evt.organizer;
      if (!org?.organizationName) continue;
      const current = map.get(org.id);
      if (current) {
        current.eventCount += 1;
        if (!current.coverUrl && evt.bannerUrl) {
          current.coverUrl = evt.bannerUrl;
        }
      } else {
        map.set(org.id, {
          id: org.id,
          name: org.organizationName,
          eventCount: 1,
          coverUrl: evt.bannerUrl,
        });
      }
    }

    return Array.from(map.values())
      .sort((a, b) => b.eventCount - a.eventCount)
      .slice(0, 8);
  }, [upcomingEvents]);

  const activeCategory = React.useMemo(
    () => categories.find((cat) => cat.slug === activeCategorySlug) ?? null,
    [categories, activeCategorySlug],
  );

  const activeCategoryEvents = React.useMemo(() => {
    if (!activeCategorySlug) return [];
    return upcomingEvents.filter(
      (evt) => evt.category?.slug === activeCategorySlug,
    );
  }, [upcomingEvents, activeCategorySlug]);

  const pastEvents = React.useMemo(() => {
    if (upcomingEvents.length === 0) {
      return [] as EventItem[];
    }
    const now = new Date();
    const ended = upcomingEvents.filter((evt) => {
      const end = new Date(evt.endTime);
      return !Number.isNaN(end.getTime()) && end < now;
    });
    if (ended.length >= 6) {
      return ended;
    }
    const withBanner = upcomingEvents.filter((evt) => Boolean(evt.bannerUrl));
    return withBanner.length > 0 ? withBanner : upcomingEvents;
  }, [upcomingEvents]);

  const viewAllEventsHref = selectedCity
    ? `/events?city=${encodeURIComponent(selectedCity)}`
    : '/events';

  return (
    <div className="space-y-8 overflow-x-clip pt-5 sm:space-y-10 sm:pt-7 lg:space-y-12">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:space-y-10 sm:px-6 lg:space-y-12">
        {/* 1. Thanh tìm kiếm chính & Chọn địa điểm */}
        <HomeSearchBar
          selectedCity={selectedCity}
          onCityChange={setSelectedCity}
          cities={cities}
        />

        {/* 2. Hero Dual Banner (Desktop 50/50) / Single Swipe Banner (Mobile) */}
        <HomeHeroBanners
          events={heroEvents}
          loading={loadingEvents}
          isOrganizer={isOrganizer}
        />

        {/* 3. Thanh danh mục ngang có icon màu */}
        <HomeCategoryStrip
          categories={categories}
          activeSlug={activeCategorySlug}
          onSelectCategory={setActiveCategorySlug}
          loading={loadingCategories}
        />

        {/* 4. Nội dung chính theo bộ lọc danh mục hoặc trang chủ mặc định */}
        {loadingEvents ? (
          <>
            <HomeEventsGridSkeleton count={4} />
            <HomeOrganizersSkeleton />
          </>
        ) : activeCategory ? (
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                  {activeCategory.name}
                  {selectedCity ? ` tại ${selectedCity}` : ''}
                </h2>
                <p className="text-xs text-muted-foreground sm:text-sm">
                  {activeCategoryEvents.length} sự kiện đang mở bán trong danh
                  mục này.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveCategorySlug('')}
                  className="text-xs font-medium text-muted-foreground hover:text-foreground sm:text-sm"
                >
                  Xem tất cả danh mục
                </button>
                <Link
                  href={`/categories/${activeCategory.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
                >
                  Trang danh mục
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>

            {activeCategoryEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
                <p className="text-sm font-semibold text-foreground sm:text-base">
                  Chưa có sự kiện nào thuộc danh mục {activeCategory.name}
                  {selectedCity ? ` tại ${selectedCity}` : ''}
                </p>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  Thử chọn danh mục hoặc địa điểm khác để khám phá thêm sự kiện.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setActiveCategorySlug('');
                    setSelectedCity('');
                  }}
                  className="mt-4 gap-1.5"
                >
                  <RotateCcw className="size-3.5" />
                  Đặt lại bộ lọc
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {activeCategoryEvents.slice(0, 8).map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            )}
          </section>
        ) : upcomingEvents.length === 0 && newestEvents.length === 0 ? (
          <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
            <p className="text-base font-semibold text-foreground">
              Chưa có sự kiện phù hợp
              {selectedCity ? ` tại ${selectedCity}` : ''}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Thử chọn địa điểm khác hoặc xem toàn bộ danh sách sự kiện trên hệ
              thống.
            </p>
            {selectedCity ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedCity('')}
                className="mt-4 gap-1.5"
              >
                <RotateCcw className="size-3.5" />
                Xem tất cả địa điểm
              </Button>
            ) : null}
          </section>
        ) : (
          <>
            {/* 4a. Lưới Sự kiện mới mở bán (4 cột desktop, 1 cột mobile) */}
            {newestEvents.length > 0 ? (
              <section className="space-y-4">
                <div className="flex items-end justify-between gap-2">
                  <div className="space-y-0.5">
                    <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                      Sự kiện mới mở bán
                    </h2>
                    <p className="text-xs text-muted-foreground sm:text-sm">
                      Vừa được cập nhật mới nhất trên DGT Events.
                    </p>
                  </div>
                  <Link
                    href={viewAllEventsHref}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
                  >
                    Xem tất cả
                    <ArrowRight className="size-3.5 sm:size-4" />
                  </Link>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {newestEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </section>
            ) : null}

            {/* 4c. Các hàng sự kiện theo từng Danh mục (Carousel vuốt mượt trên mobile) */}
            {categorySections.map(({ category, events }) => (
              <section key={category.id} className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="truncate text-lg font-bold tracking-tight text-foreground sm:text-xl">
                    {category.name}
                  </h2>

                  <Link
                    href={`/categories/${category.slug}`}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
                  >
                    Xem tất cả
                    <ArrowRight className="size-3.5 sm:size-4" />
                  </Link>
                </div>

                <Carousel opts={{ align: 'start' }} className="w-full">
                  <CarouselContent className="-ml-3 sm:-ml-4">
                    {events.map((event) => (
                      <CarouselItem
                        key={event.id}
                        className="basis-[84%] pl-3 sm:basis-[48%] sm:pl-4 lg:basis-1/4"
                      >
                        <EventCard event={event} />
                      </CarouselItem>
                    ))}
                  </CarouselContent>

                  {events.length > 4 ? (
                    <>
                      <CarouselPrevious className="-left-3 hidden size-9 border-border bg-card text-foreground shadow-sm hover:border-primary/40 hover:text-primary md:inline-flex" />
                      <CarouselNext className="-right-3 hidden size-9 border-border bg-card text-foreground shadow-sm hover:border-primary/40 hover:text-primary md:inline-flex" />
                    </>
                  ) : null}
                </Carousel>
              </section>
            ))}

            {/* 4d. Nhà tổ chức trên DGT Events */}
            <HomeOrganizersSection organizers={organizers} />
          </>
        )}
      </div>

      {/* 5. Sự kiện đã qua — Marquee 2 hàng tràn chiều rộng */}
      {loadingEvents ? (
        <HomePastMarqueeSkeleton />
      ) : !activeCategory ? (
        <HomePastMarquee events={pastEvents} />
      ) : null}

      {/* 6. Banner CTA tràn chiều rộng: Trở Thành Đối Tác Của Chúng Tôi */}
      <HomePartnerCta
        isOrganizer={isOrganizer}
        backgroundImageUrl={heroEvents[0]?.bannerUrl}
      />
    </div>
  );
}
