'use client';

import { Badge } from '@/components/ui/badge';
import { EVENT_PHASE_OPTIONS, PAYOUT_DELAY_DAYS } from '@/lib/constants';
import { formatDate } from '@/lib/format';
import type { EventPhase } from '@/types/event';

const MS_PER_DAY = 86_400_000;

export function getEventPhase(
  startTime: string,
  endTime: string,
  nowMs: number,
): { phase: EventPhase; payoutDate: Date } {
  const startMs = new Date(startTime).getTime();
  const endMs = new Date(endTime).getTime();
  const payoutMs = endMs + PAYOUT_DELAY_DAYS * MS_PER_DAY;
  const payoutDate = new Date(payoutMs);

  if (nowMs < startMs) {
    return { phase: 'UPCOMING', payoutDate };
  }
  if (nowMs <= endMs) {
    return { phase: 'ONGOING', payoutDate };
  }
  if (nowMs < payoutMs) {
    return { phase: 'ENDED', payoutDate };
  }
  return { phase: 'PAYOUT_READY', payoutDate };
}

export function EventPhaseBadge({
  startTime,
  endTime,
  nowMs,
}: {
  startTime: string;
  endTime: string;
  nowMs: number;
}) {
  const { phase, payoutDate } = getEventPhase(startTime, endTime, nowMs);
  const meta = EVENT_PHASE_OPTIONS.find((item) => item.value === phase);
  if (!meta) return null;

  return (
    <div className="flex flex-col items-start gap-0.5">
      <Badge variant="outline" className={meta.className}>
        {meta.label}
      </Badge>
      {phase === 'ENDED' ? (
        <span className="text-[11px] text-muted-foreground">
          Giải ngân: {formatDate(payoutDate.toISOString())}
        </span>
      ) : null}
    </div>
  );
}
