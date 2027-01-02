import { Suspense } from 'react';
import { AdminPayoutsClient } from '@/components/admin/payouts/admin-payouts-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminPayoutsPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <AdminPayoutsClient />
      </Suspense>
    </RoleGuard>
  );
}
