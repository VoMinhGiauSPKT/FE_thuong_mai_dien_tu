'use client';

import dynamic from 'next/dynamic';
import type { EventLocationPickerProps } from '@/components/maps/event-location-picker-inner';
import { Skeleton } from '@/components/ui/skeleton';

export const EventLocationPicker = dynamic<EventLocationPickerProps>(
  () =>
    import('@/components/maps/event-location-picker-inner').then(
      (mod) => mod.EventLocationPickerInner,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-72 w-full rounded-lg" />,
  },
);

