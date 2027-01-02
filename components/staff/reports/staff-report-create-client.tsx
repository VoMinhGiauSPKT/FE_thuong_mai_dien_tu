'use client';

import { useSearchParams } from 'next/navigation';
import { StaffReportForm } from '@/components/staff/reports/staff-report-form';

export function StaffReportCreateClient() {
  const searchParams = useSearchParams();
  const rawEventId = searchParams.get('eventId');
  const parsed = rawEventId ? Number(rawEventId) : undefined;
  const initialEventId =
    parsed && Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;

  return <StaffReportForm initialEventId={initialEventId} />;
}
