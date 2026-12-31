import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { PublicEventsBrowser } from '@/components/events/public-events-browser';
import { RoleGuard } from '@/components/guards/role-guard';
import { FadeInUp } from '@/components/shared/fade-in-up';
import { Skeleton } from '@/components/ui/skeleton';
import { DEFAULT_PUBLIC_EVENTS_PAGE_SIZE } from '@/lib/constants';
import { getSiteBaseUrl, SEO_DEFAULTS } from '@/lib/seo';
import {
  getCachedPublicCategories,
  getCachedPublicEvents,
} from '@/lib/server-data';

const baseUrl = getSiteBaseUrl();
const eventsCanonicalUrl = `${baseUrl}/events`;
const eventsTitle = 'Tất cả sự kiện';
const eventsDescription =
  'Tìm kiếm và lọc hàng trăm sự kiện, workshop, hội thảo đang mở bán trên DGT Events. Đặt vé online nhanh chóng, thanh toán VietQR tự động.';

export const metadata: Metadata = {
  title: eventsTitle,
  description: eventsDescription,
  openGraph: {
    title: `${eventsTitle} | ${SEO_DEFAULTS.siteName}`,
    description: eventsDescription,
    url: eventsCanonicalUrl,
    siteName: SEO_DEFAULTS.siteName,
    images: {
      url: SEO_DEFAULTS.imageUrl,
      width: SEO_DEFAULTS.imageWidth,
      height: SEO_DEFAULTS.imageHeight,
      alt: SEO_DEFAULTS.siteName,
    },
    locale: SEO_DEFAULTS.locale,
    phoneNumbers: SEO_DEFAULTS.phoneNumbers,
    emails: SEO_DEFAULTS.emails,
    type: 'website',
    countryName: SEO_DEFAULTS.countryName,
  },
  alternates: {
    canonical: eventsCanonicalUrl,
  },
};

async function PublicEventsLoader() {
  await connection();
  const [categories, eventsRes] = await Promise.all([
    getCachedPublicCategories(),
    getCachedPublicEvents({
      page: 1,
      perPage: DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
      phase: 'ALL',
    }),
  ]);

  return (
    <PublicEventsBrowser
      syncWithUrl
      initialCategories={categories}
      initialEvents={eventsRes.data}
      initialMeta={eventsRes.meta}
    />
  );
}

export default function PublicEventsPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <FadeInUp>
          <h1 className="text-2xl font-bold tracking-tight">Tất cả sự kiện</h1>
          <p className="text-sm text-muted-foreground">
            Tìm và lọc sự kiện phù hợp.
          </p>
        </FadeInUp>

        <Suspense
          fallback={
            <div className="space-y-6">
              <Skeleton className="h-16 w-full rounded-xl" />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
              </div>
            </div>
          }
        >
          <PublicEventsLoader />
        </Suspense>
      </div>
    </RoleGuard>
  );
}
