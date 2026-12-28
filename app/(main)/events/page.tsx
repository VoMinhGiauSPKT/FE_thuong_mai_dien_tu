import { Suspense } from 'react';
import { PublicEventsBrowser } from '@/components/events/public-events-browser';
import { RoleGuard } from '@/components/guards/role-guard';
import { FadeInUp } from '@/components/shared/fade-in-up';
import { Skeleton } from '@/components/ui/skeleton';

export default function PublicEventsPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <FadeInUp>
          <h1 className="text-2xl font-bold tracking-tight">Tất cả sự kiện</h1>
          <p className="text-sm text-muted-foreground">
            Tìm và lọc sự kiện phù hợp.
          </p>
        </FadeInUp>

        <Suspense
          fallback={
            <div className="space-y-6">
              <Skeleton className="h-16 w-full rounded-xl" />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
                <Skeleton className="h-64 rounded-xl" />
              </div>
            </div>
          }
        >
          <PublicEventsBrowser syncWithUrl />
        </Suspense>
      </div>
    </RoleGuard>
  );
}
