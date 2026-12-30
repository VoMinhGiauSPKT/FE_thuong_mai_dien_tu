import type { Event, WithContext } from 'schema-dts';
import { getSiteBaseUrl, SEO_DEFAULTS } from '@/lib/seo';

interface EventSchemaProps {
  slug: string;
  name: string;
  description: string;
  image?: string | null;
  startTime: string;
  endTime: string;
  venueName: string;
  address: string;
  city: string;
  organizerName?: string | null;
  price?: number;
  isAvailable?: boolean;
}

export function EventSchema({
  slug,
  name,
  description,
  image,
  startTime,
  endTime,
  venueName,
  address,
  city,
  organizerName,
  price,
  isAvailable = true,
}: EventSchemaProps) {
  const baseUrl = getSiteBaseUrl();
  const eventUrl = `${baseUrl}/events/${encodeURIComponent(slug)}`;
  const imageUrl = image
    ? image.startsWith('http')
      ? image
      : `${baseUrl}${image}`
    : `${baseUrl}${SEO_DEFAULTS.imageUrl}`;

  const jsonLd: WithContext<Event> = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name,
    description,
    startDate: startTime,
    endDate: endTime,
    image: imageUrl,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    location: {
      '@type': 'Place',
      name: venueName,
      address: {
        '@type': 'PostalAddress',
        streetAddress: address,
        addressLocality: city,
        addressCountry: 'VN',
      },
    },
    organizer: {
      '@type': 'Organization',
      name: organizerName || SEO_DEFAULTS.siteName,
      url: baseUrl,
    },
    ...(price !== undefined
      ? {
          offers: {
            '@type': 'Offer',
            url: eventUrl,
            priceCurrency: 'VND',
            price,
            availability: isAvailable
              ? 'https://schema.org/InStock'
              : 'https://schema.org/SoldOut',
          },
        }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
      }}
    />
  );
}
