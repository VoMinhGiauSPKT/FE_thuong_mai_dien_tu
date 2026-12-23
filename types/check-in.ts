export interface CheckInEventItem {
  id: number;
  title: string;
  slug: string;
  bannerUrl: string | null;
  startTime: string;
  endTime: string;
  venueName: string;
  city: string;
  status: string;
  totalTicketsSold: number;
  checkedInCount: number;
}

export interface CheckInTierSummary {
  id: number;
  name: string;
  totalTicketsSold: number;
  checkedInCount: number;
}

export interface RecentCheckInItem {
  id: number;
  ticketCode: string;
  tierName: string;
  buyerName: string;
  checkedInAt: string | null;
  checkerName: string;
}

export interface EventCheckInSummary {
  event: {
    id: number;
    title: string;
    slug: string;
    bannerUrl: string | null;
    startTime: string;
    endTime: string;
    venueName: string;
    city: string;
    status: string;
  };
  totalTicketsSold: number;
  checkedInCount: number;
  remainingCount: number;
  tiers: CheckInTierSummary[];
  recentCheckIns: RecentCheckInItem[];
}

export interface ScanTicketResult {
  code: string;
  message: string;
  ticket: {
    id: number;
    ticketCode: string;
    tierName: string;
    buyerName: string;
    checkedInAt: string;
  };
}

export interface GetCheckInEventsParams {
  page?: number;
  perPage?: number;
  search?: string;
  city?: string;
}
