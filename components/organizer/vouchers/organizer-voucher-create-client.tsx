'use client';

import * as React from 'react';
import { VoucherForm } from '@/components/shared/voucher-form';
import { vouchersService } from '@/services/vouchers.service';
import type { OrganizerEventVoucherSummary } from '@/types/voucher';

export function OrganizerVoucherCreateClient() {
  const [eventsSummary, setEventsSummary] = React.useState<
    OrganizerEventVoucherSummary[]
  >([]);

  React.useEffect(() => {
    let ignore = false;
    void vouchersService
      .getOrganizerEventsSummary()
      .then((data) => {
        if (!ignore) setEventsSummary(data);
      })
      .catch(() => {
        // Non-blocking
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <VoucherForm
      mode="ORGANIZER"
      backHref="/organizer/vouchers"
      organizerEvents={eventsSummary}
    />
  );
}
