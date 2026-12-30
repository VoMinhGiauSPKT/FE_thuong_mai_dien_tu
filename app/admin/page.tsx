import { Suspense } from 'react';
import { AdminDashboardClient } from '@/components/admin/dashboard/admin-dashboard-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-12 w-full rounded-xl" />
            <div className="grid gap-4 sm:grid-cols-2">
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
            </div>
            <Skeleton className="h-80 rounded-xl" />
          </div>
        }
      >
        <AdminDashboardClient />
      </Suspense>
    </RoleGuard>
  );
}
