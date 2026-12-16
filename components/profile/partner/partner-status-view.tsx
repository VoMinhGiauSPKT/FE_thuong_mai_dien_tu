'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { PartnerApplyForm } from '@/components/profile/partner/partner-apply-form';
import { PartnerApprovedCard } from '@/components/profile/partner/partner-approved-card';
import { PartnerPendingCard } from '@/components/profile/partner/partner-pending-card';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';

export function PartnerStatusView() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function syncLatestStatus() {
      try {
        const fresh = await authService.getMe();
        if (ignore) return;
        setUser(fresh);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải trạng thái đối tác',
        );
      } finally {
        if (!ignore) {
          setFetching(false);
        }
      }
    }

    void syncLatestStatus();

    return () => {
      ignore = true;
    };
  }, [setUser]);

  if (fetching) {
    return (
      <div className="max-w-2xl space-y-4 rounded-xl border border-border bg-card p-6">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const status = user?.organizerStatus ?? 'NONE';

  if (status === 'PENDING') {
    return <PartnerPendingCard user={user} />;
  }

  if (status === 'APPROVED') {
    return <PartnerApprovedCard />;
  }

  return <PartnerApplyForm user={user} onSubmitted={setUser} />;
}
