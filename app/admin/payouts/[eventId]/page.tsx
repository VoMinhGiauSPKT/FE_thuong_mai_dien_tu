import { Suspense } from 'react';
import { AdminPayoutDetailClient } from '@/components/admin/payouts/admin-payout-detail-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function AdminPayoutDetailLoader({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  return <AdminPayoutDetailClient eventId={Number(eventId)} />;
}

export default function AdminPayoutDetailPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-6xl space-y-6">
            <Skeleton className="h-16 w-full rounded-xl" />
            <div className="grid gap-4 sm:grid-cols-3">
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
            </div>
            <Skeleton className="h-80 rounded-xl" />
          </div>
        }
      >
        <AdminPayoutDetailLoader params={params} />
      </Suspense>
    </RoleGuard>
  );
}
