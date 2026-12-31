import { API_BASE_URL } from '@/lib/api';

export interface TrackVisitPayload {
  eventId?: number;
  eventSlug?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  landingPath?: string;
  sessionKey?: string;
}

export const analyticsService = {
  trackVisit(payload: TrackVisitPayload): void {
    void fetch(`${API_BASE_URL}/analytics/visit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      keepalive: true,
    }).catch(() => undefined);
  },
};
