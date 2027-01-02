'use client';

import { Badge } from '@/components/ui/badge';
import { BANNER_BOOKING_STATUS_DISPLAY } from '@/lib/constants';
import type { BannerBookingStatus } from '@/types/banner';

export function BannerStatusBadge({
  status,
}: {
  status: BannerBookingStatus;
}) {
  const display = BANNER_BOOKING_STATUS_DISPLAY[status];
  return (
    <Badge variant="outline" className={display.className}>
      {display.label}
    </Badge>
  );
}
