'use client';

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
import {
  HomeEventsGridSkeleton,
  HomeOrganizersSkeleton,
  HomePastMarqueeSkeleton,
} from '@/components/events/home/home-skeletons';
import { FadeInUp } from '@/components/shared/fade-in-up';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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

export function HomeShowcase() {
  const user = useAuthStore((state) => state.user);
  const isOrganizer = user?.role === 'ORGANIZER';

  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = React.useState(true);

  const [activeCategorySlug, setActiveCategorySlug] = React.useState('');

  const [upcomingEvents, setUpcomingEvents] = React.useState<EventItem[]>([]);
  const [newestEvents, setNewestEvents] = React.useState<EventItem[]>([]);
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
        const [upcomingRes, newestRes] = await Promise.all([
          eventsService.getPublicEvents({
            page: 1,
            perPage: 36,
            sort: 'startTime.asc',
          }),
          eventsService.getPublicEvents({
            page: 1,
            perPage: 8,
            sort: 'createdAt.desc',
          }),
        ]);

        if (!ignore) {
          setUpcomingEvents(upcomingRes.data);
          setNewestEvents(newestRes.data);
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
  }, []);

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

  return (
    <div className="space-y-8 overflow-x-clip pt-5 sm:space-y-10 sm:pt-7 lg:space-y-12">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:space-y-10 sm:px-6 lg:space-y-12">
        <h1 className="sr-only">
          DGT Events - Đặt vé sự kiện, Workshop &amp; Hội thảo
        </h1>
        {/* 1. Hero Dual Banner (Desktop 50/50) / Single Swipe Banner (Mobile) */}
        <FadeInUp>
          <HomeHeroBanners
            events={heroEvents}
            loading={loadingEvents}
            isOrganizer={isOrganizer}
          />
        </FadeInUp>

        {/* 2. Thanh danh mục ngang */}
        <FadeInUp delayMs={60}>
          <HomeCategoryStrip
            categories={categories}
            activeSlug={activeCategorySlug}
            onSelectCategory={setActiveCategorySlug}
            loading={loadingCategories}
          />
        </FadeInUp>

        {/* 3. Nội dung chính theo bộ lọc danh mục hoặc trang chủ mặc định */}
        {loadingEvents ? (
          <>
            <HomeEventsGridSkeleton count={4} />
            <HomeOrganizersSkeleton />
          </>
        ) : activeCategory ? (
          <FadeInUp>
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div className="space-y-0.5">
                  <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                    {activeCategory.name}
                  </h2>
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    {activeCategoryEvents.length} sự kiện đang mở bán.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setActiveCategorySlug('')}
                  >
                    Tất cả danh mục
                  </Button>
                  <Link
                    href={`/categories/${activeCategory.slug}`}
                    className="text-xs font-semibold text-primary hover:underline sm:text-sm"
                  >
                    Trang danh mục
                  </Link>
                </div>
              </div>

              {activeCategoryEvents.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <p className="text-sm font-semibold text-foreground sm:text-base">
                      Chưa có sự kiện phù hợp
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                      Thử chọn danh mục khác.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveCategorySlug('')}
                      className="mt-4"
                    >
                      Đặt lại bộ lọc
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {activeCategoryEvents.slice(0, 8).map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              )}
            </section>
          </FadeInUp>
        ) : upcomingEvents.length === 0 && newestEvents.length === 0 ? (
          <FadeInUp>
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-14 text-center">
                <p className="text-base font-semibold text-foreground">
                  Chưa có sự kiện phù hợp
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Hiện chưa có sự kiện đang mở bán.
                </p>
              </CardContent>
            </Card>
          </FadeInUp>
        ) : (
          <>
            {/* 4a. Lưới Sự kiện mới mở bán (4 cột desktop, 1 cột mobile) */}
            {newestEvents.length > 0 ? (
              <FadeInUp>
                <section className="space-y-4">
                  <div className="flex items-end justify-between gap-2">
                    <div className="space-y-0.5">
                      <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
                        Sự kiện mới mở bán
                      </h2>
                      <p className="text-xs text-muted-foreground sm:text-sm">
                        Vừa cập nhật mới nhất.
                      </p>
                    </div>
                    <Link
                      href="/events"
                      className="shrink-0 text-xs font-semibold text-primary hover:underline sm:text-sm"
                    >
                      Xem tất cả
                    </Link>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {newestEvents.map((event) => (
                      <EventCard key={event.id} event={event} />
                    ))}
                  </div>
                </section>
              </FadeInUp>
            ) : null}

            {/* 4c. Các hàng sự kiện theo từng Danh mục (Carousel vuốt mượt trên mobile) */}
            {categorySections.map(({ category, events }) => (
              <FadeInUp key={category.id}>
                <section className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="truncate text-lg font-bold tracking-tight text-foreground sm:text-xl">
                      {category.name}
                    </h2>

                    <Link
                      href={`/categories/${category.slug}`}
                      className="shrink-0 text-xs font-semibold text-primary hover:underline sm:text-sm"
                    >
                      Xem tất cả
                    </Link>
                  </div>

                  <Carousel opts={{ align: 'start' }} className="w-full">
                    <CarouselContent className="-ml-3 py-2 sm:-ml-4">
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
              </FadeInUp>
            ))}

            {/* 4d. Nhà tổ chức trên DGT Events */}
            <FadeInUp>
              <HomeOrganizersSection organizers={organizers} />
            </FadeInUp>
          </>
        )}
      </div>

      {/* 5. Sự kiện đã qua — Marquee 2 hàng tràn chiều rộng */}
      {loadingEvents ? (
        <HomePastMarqueeSkeleton />
      ) : !activeCategory ? (
        <FadeInUp>
          <HomePastMarquee events={pastEvents} />
        </FadeInUp>
      ) : null}

      {/* 6. Banner CTA tràn chiều rộng: Trở Thành Đối Tác Của Chúng Tôi */}
      <FadeInUp>
        <HomePartnerCta
          isOrganizer={isOrganizer}
          backgroundImageUrl={heroEvents[0]?.bannerUrl}
        />
      </FadeInUp>
    </div>
  );
}
