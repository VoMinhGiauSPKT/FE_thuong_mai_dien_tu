'use client';

import dynamic from 'next/dynamic';
import type { EventLocationMapProps } from '@/components/maps/event-location-map-inner';
import { Skeleton } from '@/components/ui/skeleton';

export const EventLocationMap = dynamic<EventLocationMapProps>(
  () =>
    import('@/components/maps/event-location-map-inner').then(
      (mod) => mod.EventLocationMapInner,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full rounded-lg" />,
  },
);

