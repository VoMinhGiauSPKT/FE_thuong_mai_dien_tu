'use client';

import { CheckCircle2, Clock3, Flag, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { EVENT_STATUS_DISPLAY } from '@/lib/constants';
import type { EventStatus } from '@/types/event';

const STATUS_ICONS: Record<EventStatus, typeof Clock3> = {
  PENDING_APPROVAL: Clock3,
  PUBLISHED: CheckCircle2,
  REJECTED: XCircle,
  COMPLETED: Flag,
};

export function EventStatusBadge({ status }: { status: EventStatus }) {
  const display = EVENT_STATUS_DISPLAY[status];
  const Icon = STATUS_ICONS[status];

  return (
    <Badge variant="outline" className={display.className}>
      <Icon className="size-3" />
      {display.label}
    </Badge>
  );
}

