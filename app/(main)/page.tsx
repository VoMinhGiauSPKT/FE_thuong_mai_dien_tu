import { connection } from 'next/server';
import { Suspense } from 'react';
import { HomeFeaturedEvents } from '@/components/events/home/home-featured-events';
import { HomeHeroBanners } from '@/components/events/home/home-hero-banners';
import { HomeHowItWorks } from '@/components/events/home/home-how-it-works';
import { HomeOrganizerCta } from '@/components/events/home/home-organizer-cta';
import { HomeFeaturedEventsSkeleton } from '@/components/events/home/home-skeletons';
import { RoleGuard } from '@/components/guards/role-guard';
import { FadeInUp } from '@/components/shared/fade-in-up';
import { WebSiteSchema } from '@/components/shared/website-schema';
import { Skeleton } from '@/components/ui/skeleton';
import {
  getCachedPublicEvents,
  getFreshActiveBanners,
} from '@/lib/server-data';
import type { EventItem } from '@/types/event';

async function HomeBannerSection() {
  await connection();
  const [activeBanners, upcomingRes] = await Promise.all([
    getFreshActiveBanners(),
    getCachedPublicEvents({
      page: 1,
      perPage: 10,
      sort: 'startTime.asc',
    }),
  ]);

  const paidEvents: EventItem[] = [];
  const usedIds = new Set<number>();
  for (const booking of activeBanners) {
    if (!booking.event || usedIds.has(booking.event.id)) continue;
    usedIds.add(booking.event.id);
    paidEvents.push(booking.event as EventItem);
  }

  const withBanner = upcomingRes.data.filter(
    (evt) => Boolean(evt.bannerUrl) && !usedIds.has(evt.id),
  );
  const fillerPool =
    withBanner.length > 0
      ? withBanner
      : upcomingRes.data.filter((evt) => !usedIds.has(evt.id));

  const heroEvents = [...paidEvents, ...fillerPool].slice(0, 5);

  return (
    <FadeInUp>
      <HomeHeroBanners events={heroEvents} />
    </FadeInUp>
  );
}

async function HomeFeaturedSection() {
  await connection();
  const upcomingRes = await getCachedPublicEvents({
    page: 1,
    perPage: 8,
    sort: 'startTime.asc',
  });
  let featuredEvents = upcomingRes.data;

  if (featuredEvents.length < 8) {
    const fallbackRes = await getCachedPublicEvents({
      page: 1,
      perPage: 8,
      phase: 'ALL',
      sort: 'startTime.desc',
    });
    const seen = new Set(featuredEvents.map((e) => e.id));
    featuredEvents = [
      ...featuredEvents,
      ...fallbackRes.data.filter((e) => !seen.has(e.id)),
    ].slice(0, 8);
  }

  return (
    <FadeInUp delayMs={80}>
      <HomeFeaturedEvents events={featuredEvents} />
    </FadeInUp>
  );
}

export default function HomePage() {
  return (
    <>
      <WebSiteSchema />
      <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
        <div className="mx-auto max-w-7xl space-y-10 overflow-x-clip px-4 py-6 sm:space-y-12 sm:px-6 sm:py-8 lg:space-y-14">
          <h1 className="sr-only">
            DGT Events - Đặt vé sự kiện, Workshop &amp; Hội thảo
          </h1>

          {/* 1. Banner đầu trang (giữ nguyên) */}
          <Suspense
            fallback={
              <Skeleton className="aspect-video w-full rounded-xl md:aspect-[21/9] lg:max-h-[460px]" />
            }
          >
            <HomeBannerSection />
          </Suspense>

          {/* 2. Sự kiện nổi bật (lưới 4x2) */}
          <Suspense fallback={<HomeFeaturedEventsSkeleton />}>
            <HomeFeaturedSection />
          </Suspense>

          {/* 3. Quy trình sử dụng 3 bước */}
          <FadeInUp>
            <HomeHowItWorks />
          </FadeInUp>

          {/* 4. Banner kêu gọi Nhà tổ chức */}
          <FadeInUp>
            <HomeOrganizerCta />
          </FadeInUp>
        </div>
      </RoleGuard>
    </>
  );
}
