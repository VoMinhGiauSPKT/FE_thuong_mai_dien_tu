import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { CategoryEventsClient } from '@/components/events/category-events-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';
import {
  formatVietnameseDate,
  getSiteBaseUrl,
  SEO_DEFAULTS,
  serverFetchJson,
} from '@/lib/seo';
import type { PaginatedResponse } from '@/types/api';
import type { Category } from '@/types/category';
import type { EventItem } from '@/types/event';

async function getCurrentMonthLabel(): Promise<string> {
  'use cache';
  cacheLife('days');
  return formatVietnameseDate(new Date());
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await serverFetchJson<Category>(
    `/categories/${encodeURIComponent(slug)}`,
  );

  if (!category) {
    return notFound();
  }

  const categoryName = category.name.toLowerCase();
  const eventsRes = await serverFetchJson<PaginatedResponse<EventItem>>(
    `/events?category=${encodeURIComponent(slug)}&page=1&perPage=10`,
  );
  const topEvents = (eventsRes?.data ?? [])
    .slice(0, 10)
    .map((event) => event.title.toLowerCase());

  const baseUrl = getSiteBaseUrl();
  const canonicalUrl = `${baseUrl}/categories/${encodeURIComponent(slug)}`;
  const monthLabel = await getCurrentMonthLabel();
  const title = `Sự kiện ${categoryName} nổi bật nhất trong ${monthLabel}`;
  const description = `Khám phá danh sách sự kiện ${categoryName} hấp dẫn tại DGT Events. Đặt vé online nhanh chóng, thanh toán VietQR tự động và nhận vé QR tức thì.`;

  return {
    title,
    description,
    keywords: [
      'đặt vé sự kiện',
      'vé sự kiện online',
      'DGT Events',
      categoryName,
      `sự kiện ${categoryName}`,
      `vé ${categoryName}`,
      ...topEvents,
    ],
    openGraph: {
      title,
      description,
      url: canonicalUrl,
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
      canonical: canonicalUrl,
    },
  };
}

async function ConnectionMarker() {
  await connection();
  return null;
}

async function CategoryDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CategoryEventsClient slug={slug} />;
}

export default function CategoryDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <ConnectionMarker />
      </Suspense>
      <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
              <Skeleton className="h-24 w-full rounded-xl" />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
              </div>
            </div>
          }
        >
          <CategoryDetailLoader params={props.params} />
        </Suspense>
      </RoleGuard>
    </>
  );
}
