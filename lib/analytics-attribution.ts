export const TRAFFIC_SESSION_KEY_STORAGE = 'dgt_traffic_session_key';
export const TRAFFIC_ATTRIBUTION_STORAGE = 'dgt_traffic_attribution';
export const TRAFFIC_TRACKED_KEYS_STORAGE = 'dgt_traffic_tracked_keys';

export interface StoredTrafficAttribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  referrer?: string;
}

export function getOrCreateTrafficSessionKey(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const existing = window.sessionStorage.getItem(TRAFFIC_SESSION_KEY_STORAGE);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.sessionStorage.setItem(TRAFFIC_SESSION_KEY_STORAGE, generated);
    return generated;
  } catch {
    return undefined;
  }
}

export function hasTrackedInSession(key: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.sessionStorage.getItem(TRAFFIC_TRACKED_KEYS_STORAGE);
    if (!raw) return false;
    const list = JSON.parse(raw) as string[];
    return Array.isArray(list) && list.includes(key);
  } catch {
    return false;
  }
}

export function markTrackedInSession(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.sessionStorage.getItem(TRAFFIC_TRACKED_KEYS_STORAGE);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    const next = Array.isArray(list) ? list : [];
    if (!next.includes(key)) {
      next.push(key);
      window.sessionStorage.setItem(
        TRAFFIC_TRACKED_KEYS_STORAGE,
        JSON.stringify(next.slice(-80)),
      );
    }
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

export function saveTrafficAttribution(
  attribution: StoredTrafficAttribution,
): void {
  if (typeof window === 'undefined') return;
  if (!attribution.utmSource && !attribution.referrer) return;

  try {
    const clean: StoredTrafficAttribution = {
      ...(attribution.utmSource ? { utmSource: attribution.utmSource } : {}),
      ...(attribution.utmMedium ? { utmMedium: attribution.utmMedium } : {}),
      ...(attribution.utmCampaign
        ? { utmCampaign: attribution.utmCampaign }
        : {}),
      ...(attribution.referrer ? { referrer: attribution.referrer } : {}),
    };
    window.sessionStorage.setItem(
      TRAFFIC_ATTRIBUTION_STORAGE,
      JSON.stringify(clean),
    );
  } catch {
    // Ignore storage quota errors in private browsing modes
  }
}

export function getStoredTrafficAttribution(): StoredTrafficAttribution {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.sessionStorage.getItem(TRAFFIC_ATTRIBUTION_STORAGE);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StoredTrafficAttribution;
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function getOrderAttributionFields(): StoredTrafficAttribution & {
  sessionKey?: string;
} {
  const attribution = getStoredTrafficAttribution();
  const sessionKey = getOrCreateTrafficSessionKey();
  return {
    ...attribution,
    ...(sessionKey ? { sessionKey } : {}),
  };
}
