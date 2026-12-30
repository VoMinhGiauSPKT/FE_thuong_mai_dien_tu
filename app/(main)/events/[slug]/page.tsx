import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { EventSchema } from '@/components/events/event-schema';
import { PublicEventDetail } from '@/components/events/public-event-detail';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';
import { getSiteBaseUrl, SEO_DEFAULTS, serverFetchJson } from '@/lib/seo';
import type { EventItem } from '@/types/event';
import type { EventTicketsResponse } from '@/types/ticket';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const event = await serverFetchJson<EventItem>(
    `/events/${encodeURIComponent(slug)}`,
  );

  if (!event) {
    return notFound();
  }

  const baseUrl = getSiteBaseUrl();
  const canonicalUrl = `${baseUrl}/events/${encodeURIComponent(slug)}`;
  const eventTitle = event.title.trim();
  const categoryName = event.category?.name?.toLowerCase();
  const cityName = event.city?.trim();
  const orgName = event.organizer?.organizationName?.trim();

  const description = `Đặt vé ${eventTitle}${cityName ? ` tại ${cityName}` : ''} trên DGT Events. Thanh toán VietQR tự động, nhận vé điện tử và check-in QR tức thì.`;
  const ogImageUrl = event.bannerUrl || SEO_DEFAULTS.imageUrl;

  const keywords = [
    eventTitle.toLowerCase(),
    `vé ${eventTitle.toLowerCase()}`,
    ...(categoryName ? [categoryName, `sự kiện ${categoryName}`] : []),
    ...(cityName ? [`sự kiện ${cityName.toLowerCase()}`] : []),
    ...(event.venueName ? [event.venueName.toLowerCase()] : []),
    ...(orgName ? [orgName.toLowerCase()] : []),
    'đặt vé sự kiện',
    'DGT Events',
  ];

  return {
    title: eventTitle,
    description,
    keywords,
    openGraph: {
      title: eventTitle,
      description,
      url: canonicalUrl,
      siteName: SEO_DEFAULTS.siteName,
      images: {
        url: ogImageUrl,
        width: SEO_DEFAULTS.imageWidth,
        height: SEO_DEFAULTS.imageHeight,
        alt: eventTitle,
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

async function PublicEventDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const encodedSlug = encodeURIComponent(slug);
  const [event, ticketsRes] = await Promise.all([
    serverFetchJson<EventItem>(`/events/${encodedSlug}`),
    serverFetchJson<EventTicketsResponse>(`/events/${encodedSlug}/tickets`),
  ]);

  const tiers = ticketsRes?.ticketTiers ?? [];
  const lowestPrice =
    tiers.length > 0 ? Math.min(...tiers.map((tier) => tier.price)) : undefined;
  const hasAvailableTickets =
    event?.status === 'PUBLISHED' &&
    tiers.some((tier) => tier.availableQuantity > 0);

  return (
    <>
      {event ? (
        <EventSchema
          slug={slug}
          name={event.title}
          description={`Đặt vé ${event.title}${event.city ? ` tại ${event.city}` : ''} trên DGT Events. Thanh toán VietQR tự động, nhận vé điện tử và check-in QR tức thì.`}
          image={event.bannerUrl}
          startTime={event.startTime}
          endTime={event.endTime}
          venueName={event.venueName}
          address={event.address}
          city={event.city}
          organizerName={event.organizer?.organizationName}
          price={lowestPrice}
          isAvailable={hasAvailableTickets}
        />
      ) : null}
      <PublicEventDetail slug={slug} />
    </>
  );
}

export default function PublicEventDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
            <Skeleton className="h-14 w-full rounded-xl" />
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-4 lg:col-span-2">
                <Skeleton className="aspect-video w-full rounded-xl" />
                <Skeleton className="h-56 w-full rounded-xl" />
              </div>
              <div className="space-y-4">
                <Skeleton className="h-44 w-full rounded-xl" />
                <Skeleton className="h-64 w-full rounded-xl" />
              </div>
            </div>
          </div>
        }
      >
        <PublicEventDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
