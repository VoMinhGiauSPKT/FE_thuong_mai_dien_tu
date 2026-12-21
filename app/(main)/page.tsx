import { Suspense } from 'react';
import { HomeShowcase } from '@/components/events/home-showcase';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

export default function HomePage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
            <Skeleton className="h-52 w-full rounded-2xl" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-64 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          </div>
        }
      >
        <HomeShowcase />
      </Suspense>
    </RoleGuard>
  );
}
