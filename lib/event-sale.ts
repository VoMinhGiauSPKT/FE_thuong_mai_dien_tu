import type { EventItem } from '@/types/event';

export type EventSaleStatus = 'OPEN' | 'ONGOING' | 'ENDED';

export function getEventSaleStatus(
  event: Pick<EventItem, 'status' | 'startTime' | 'endTime'>,
  nowMs: number = Date.now(),
): EventSaleStatus {
  if (event.status === 'COMPLETED') {
    return 'ENDED';
  }

  const startMs = new Date(event.startTime).getTime();
  const endMs = new Date(event.endTime).getTime();

  if (!Number.isNaN(endMs) && nowMs >= endMs) {
    return 'ENDED';
  }

  if (!Number.isNaN(startMs) && nowMs >= startMs) {
    return 'ONGOING';
  }

  return 'OPEN';
}
