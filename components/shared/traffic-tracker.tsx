'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import {
  getOrCreateTrafficSessionKey,
  hasTrackedInSession,
  markTrackedInSession,
  saveTrafficAttribution,
} from '@/lib/analytics-attribution';
import { analyticsService } from '@/services/analytics.service';

const INTERNAL_ROUTE_PREFIXES = ['/admin', '/organizer', '/staff', '/profile'];

function extractEventSlug(pathname: string): string | undefined {
  const match = pathname.match(/^\/events\/([^/]+)\/?$/);
  return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

function getExternalReferrer(): string | undefined {
  const raw = document.referrer?.trim();
  if (!raw) return undefined;
  try {
    const refUrl = new URL(raw);
    if (refUrl.origin === window.location.origin) {
      return undefined;
    }
    return raw.slice(0, 500);
  } catch {
    return undefined;
  }
}

export function TrafficTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const utmSource = searchParams.get('utm_source')?.trim() || undefined;
  const utmMedium = searchParams.get('utm_medium')?.trim() || undefined;
  const utmCampaign = searchParams.get('utm_campaign')?.trim() || undefined;

  useEffect(() => {
    if (!pathname) return;
    if (
      INTERNAL_ROUTE_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
      )
    ) {
      return;
    }

    const referrer = getExternalReferrer();
    const eventSlug = extractEventSlug(pathname);
    const sessionKey = getOrCreateTrafficSessionKey();

    if (utmSource || referrer) {
      saveTrafficAttribution({
        utmSource,
        utmMedium,
        utmCampaign,
        referrer,
      });
    }

    const visitDedupKey = `visit|${pathname}|${utmSource?.toLowerCase() ?? ''}|${referrer ?? ''}`;
    if (!hasTrackedInSession(visitDedupKey)) {
      markTrackedInSession(visitDedupKey);
      analyticsService.trackVisit({
        eventSlug,
        utmSource,
        utmMedium,
        utmCampaign,
        referrer,
        landingPath: pathname.slice(0, 255),
        sessionKey,
      });
    }

    if (eventSlug) {
      const viewDedupKey = `event|VIEW_EVENT|${eventSlug}`;
      analyticsService.trackEvent(
        {
          eventName: 'VIEW_EVENT',
          eventSlug,
          utmSource,
          utmMedium,
          utmCampaign,
          referrer,
          sessionKey,
        },
        viewDedupKey,
      );
    }
  }, [pathname, utmSource, utmMedium, utmCampaign]);

  return null;
}
