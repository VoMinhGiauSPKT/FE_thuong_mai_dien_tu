import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerDashboardClient } from '@/components/organizer/dashboard/organizer-dashboard-client';
import { Skeleton } from '@/components/ui/skeleton';

export default function OrganizerPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-12 w-full rounded-xl" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
            </div>
            <Skeleton className="h-80 rounded-xl" />
          </div>
        }
      >
        <OrganizerDashboardClient />
      </Suspense>
    </RoleGuard>
  );
}
