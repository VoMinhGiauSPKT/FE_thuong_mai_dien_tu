import {
  getOrCreateTrafficSessionKey,
  getStoredTrafficAttribution,
  hasTrackedInSession,
  markTrackedInSession,
} from '@/lib/analytics-attribution';
import { API_BASE_URL, apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type {
  EventTrackingReportResponse,
  GetEventTrackingParams,
} from '@/types/analytics';

export type TrackingEventName =
  | 'VIEW_EVENT'
  | 'CLICK_CTA'
  | 'ADD_TO_CART'
  | 'APPLY_VOUCHER'
  | 'BEGIN_CHECKOUT';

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

export interface TrackEventPayload {
  eventName: TrackingEventName;
  eventId?: number;
  eventSlug?: string;
  ticketTierId?: number;
  elementKey?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
  sessionKey?: string;
}

function sendBeaconPost(path: string, payload: object): void {
  void fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => undefined);
}

export const analyticsService = {
  trackVisit(payload: TrackVisitPayload): void {
    sendBeaconPost('/analytics/visit', payload);
  },

  trackEvent(payload: TrackEventPayload, dedupKey?: string): void {
    if (dedupKey) {
      if (hasTrackedInSession(dedupKey)) return;
      markTrackedInSession(dedupKey);
    }

    const stored = getStoredTrafficAttribution();
    const sessionKey = payload.sessionKey ?? getOrCreateTrafficSessionKey();

    sendBeaconPost('/analytics/event', {
      ...payload,
      utmSource: payload.utmSource ?? stored.utmSource,
      utmMedium: payload.utmMedium ?? stored.utmMedium,
      utmCampaign: payload.utmCampaign ?? stored.utmCampaign,
      referrer: payload.referrer ?? stored.referrer,
      sessionKey,
    });
  },

  async getAdminEventTracking(
    eventId: number,
    params: GetEventTrackingParams = {},
  ): Promise<EventTrackingReportResponse> {
    const qs = buildQueryString(params);
    return apiFetch<EventTrackingReportResponse>(
      `/admin/events/${eventId}/tracking${qs}`,
    );
  },
};
