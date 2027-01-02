import { cacheLife, cacheTag } from 'next/cache';
import { cache } from 'react';
import { DEFAULT_PUBLIC_EVENTS_PAGE_SIZE } from '@/lib/constants';
import { getApiBaseUrl } from '@/lib/seo';
import type { PaginatedResponse } from '@/types/api';
import type { BannerBookingItem } from '@/types/banner';
import type { Category } from '@/types/category';
import type { EventItem, PublicEventPhase } from '@/types/event';
import type { EventTicketsResponse } from '@/types/ticket';

async function fetchBackendJson<T>(
  path: string,
  init?: RequestInit,
): Promise<T | null> {
  try {
    const res = await fetch(`${getApiBaseUrl()}${path}`, init);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function fetchCachedCategories(): Promise<Category[]> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag('categories');
  return (await fetchBackendJson<Category[]>('/categories')) ?? [];
}

async function fetchCachedCategoryBySlug(
  slug: string,
): Promise<Category | null> {
  'use cache';
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag('categories', `category-${slug}`);
  return fetchBackendJson<Category>(`/categories/${encodeURIComponent(slug)}`);
}

async function fetchCachedPublicEvents(params: {
  page?: number;
  perPage?: number;
  sort?: string;
  phase?: PublicEventPhase | 'ALL';
  category?: string;
}): Promise<PaginatedResponse<EventItem>> {
  'use cache';
  cacheLife({ stale: 30, revalidate: 60, expire: 600 });
  cacheTag('events');

  const qs = new URLSearchParams();
  qs.set('page', String(params.page ?? 1));
  qs.set('perPage', String(params.perPage ?? DEFAULT_PUBLIC_EVENTS_PAGE_SIZE));
  if (params.sort) qs.set('sort', params.sort);
  if (params.phase) qs.set('phase', params.phase);
  if (params.category) qs.set('category', params.category);

  const res = await fetchBackendJson<PaginatedResponse<EventItem>>(
    `/events?${qs.toString()}`,
  );
  return (
    res ?? {
      data: [],
      meta: {
        total: 0,
        page: params.page ?? 1,
        perPage: params.perPage ?? DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
        pageCount: 1,
      },
    }
  );
}

async function fetchCachedPublicEventBySlug(
  slug: string,
): Promise<EventItem | null> {
  'use cache';
  cacheLife({ stale: 30, revalidate: 60, expire: 600 });
  cacheTag('events', `event-${slug}`);
  return fetchBackendJson<EventItem>(`/events/${encodeURIComponent(slug)}`);
}

// React cache() = Request Memoization: deduplicates calls shared between
// generateMetadata() and page Server Components within the same request.
export const getCachedPublicCategories = cache(fetchCachedCategories);
export const getCachedCategoryBySlug = cache(fetchCachedCategoryBySlug);
export const getCachedPublicEvents = cache(fetchCachedPublicEvents);
export const getCachedPublicEventBySlug = cache(fetchCachedPublicEventBySlug);

// Live ticket availability must never serve stale inventory counts.
export const getFreshPublicEventTickets = cache(
  async (slug: string): Promise<EventTicketsResponse | null> => {
    return fetchBackendJson<EventTicketsResponse>(
      `/events/${encodeURIComponent(slug)}/tickets`,
      { cache: 'no-store' },
    );
  },
);

export const getFreshActiveBanners = cache(
  async (): Promise<BannerBookingItem[]> => {
    return (
      (await fetchBackendJson<BannerBookingItem[]>('/banners/active', {
        cache: 'no-store',
      })) ?? []
    );
  },
);
