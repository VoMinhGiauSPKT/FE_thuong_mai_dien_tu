import { ArrowLeft, FolderKanban, PauseCircle } from 'lucide-react';
import type { Metadata } from 'next';
import { cacheLife } from 'next/cache';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { PublicEventsBrowser } from '@/components/events/public-events-browser';
import { RoleGuard } from '@/components/guards/role-guard';
import { MarkdownRenderer } from '@/components/shared/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { DEFAULT_PUBLIC_EVENTS_PAGE_SIZE } from '@/lib/constants';
import { formatVietnameseDate, getSiteBaseUrl, SEO_DEFAULTS } from '@/lib/seo';
import {
  getCachedCategoryBySlug,
  getCachedPublicEvents,
} from '@/lib/server-data';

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
  const category = await getCachedCategoryBySlug(slug);

  if (!category) {
    return notFound();
  }

  const categoryName = category.name.toLowerCase();
  const eventsRes = await getCachedPublicEvents({
    category: slug,
    page: 1,
    perPage: 10,
  });
  const topEvents = eventsRes.data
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

async function CategoryHeaderSection({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const category = await getCachedCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  return (
    <div className="rounded-2xl border border-border bg-gradient-to-r from-primary/10 via-primary/5 to-background p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
              <FolderKanban className="size-4" />
              Danh mục sự kiện
            </span>
            {!category.isActive ? (
              <Badge
                variant="outline"
                className="border-amber-200 bg-amber-50 text-amber-700"
              >
                <PauseCircle className="size-3" />
                Danh mục này hiện tạm ngừng nhận sự kiện mới
              </Badge>
            ) : null}
          </div>
          <h1 className="text-2xl font-bold tracking-tight">{category.name}</h1>
          {category.description ? (
            <MarkdownRenderer
              content={category.description}
              className="max-w-3xl text-muted-foreground"
            />
          ) : null}
        </div>

        <Link
          href="/events"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <ArrowLeft className="size-4" />
          Tất cả sự kiện
        </Link>
      </div>
    </div>
  );
}

async function CategoryEventsSection({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const eventsRes = await getCachedPublicEvents({
    category: slug,
    page: 1,
    perPage: DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
    phase: 'ALL',
  });

  return (
    <PublicEventsBrowser
      lockedCategorySlug={slug}
      syncWithUrl
      initialEvents={eventsRes.data}
      initialMeta={eventsRes.meta}
    />
  );
}

export default function CategoryDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* 1. Header danh mục — RSC thuần (0 client JS), stream lên trước */}
        <Suspense fallback={<Skeleton className="h-28 w-full rounded-2xl" />}>
          <CategoryHeaderSection params={props.params} />
        </Suspense>

        {/* 2. Danh sách sự kiện theo danh mục — stream độc lập */}
        <Suspense
          fallback={
            <div className="space-y-6">
              <Skeleton className="h-14 w-full rounded-xl" />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
              </div>
            </div>
          }
        >
          <CategoryEventsSection params={props.params} />
        </Suspense>
      </div>
    </RoleGuard>
  );
}
