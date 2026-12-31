'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';
import { analyticsService } from '@/services/analytics.service';

const SESSION_KEY_STORAGE = 'dgt_traffic_session_key';
const TRACKED_KEYS_STORAGE = 'dgt_traffic_tracked_keys';

const INTERNAL_ROUTE_PREFIXES = ['/admin', '/organizer', '/staff', '/profile'];

function getOrCreateSessionKey(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY_STORAGE);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(SESSION_KEY_STORAGE, generated);
    return generated;
  } catch {
    return `${Date.now()}`;
  }
}

function hasTrackedInSession(key: string): boolean {
  try {
    const raw = window.sessionStorage.getItem(TRACKED_KEYS_STORAGE);
    if (!raw) return false;
    const list = JSON.parse(raw) as string[];
    return Array.isArray(list) && list.includes(key);
  } catch {
    return false;
  }
}

function markTrackedInSession(key: string): void {
  try {
    const raw = window.sessionStorage.getItem(TRACKED_KEYS_STORAGE);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    const next = Array.isArray(list) ? list : [];
    if (!next.includes(key)) {
      next.push(key);
      window.sessionStorage.setItem(
        TRACKED_KEYS_STORAGE,
        JSON.stringify(next.slice(-50)),
      );
    }
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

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
    const dedupKey = `${pathname}|${utmSource?.toLowerCase() ?? ''}|${referrer ?? ''}`;

    if (hasTrackedInSession(dedupKey)) {
      return;
    }
    markTrackedInSession(dedupKey);

    analyticsService.trackVisit({
      eventSlug,
      utmSource,
      utmMedium,
      utmCampaign,
      referrer,
      landingPath: pathname.slice(0, 255),
      sessionKey: getOrCreateSessionKey(),
    });
  }, [pathname, utmSource, utmMedium, utmCampaign]);

  return null;
}
