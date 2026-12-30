import type { MetadataRoute } from 'next';
import { getSiteBaseUrl, serverFetchJson } from '@/lib/seo';
import type { PaginatedResponse } from '@/types/api';
import type { Category } from '@/types/category';
import type { EventItem } from '@/types/event';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteBaseUrl();

  const [categories, eventsRes] = await Promise.all([
    serverFetchJson<Category[]>('/categories'),
    serverFetchJson<PaginatedResponse<EventItem>>('/events?page=1&perPage=100'),
  ]);

  const categoryPages: MetadataRoute.Sitemap = (categories ?? []).map(
    (category) => ({
      url: `${baseUrl}/categories/${encodeURIComponent(category.slug)}`,
      priority: 0.8,
      lastModified: category.updatedAt,
    }),
  );

  const eventPages: MetadataRoute.Sitemap = (eventsRes?.data ?? []).map(
    (event) => ({
      url: `${baseUrl}/events/${encodeURIComponent(event.slug)}`,
      priority: 0.6,
      lastModified: event.updatedAt,
    }),
  );

  return [
    {
      url: baseUrl,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/events`,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    ...categoryPages,
    ...eventPages,
  ];
}
