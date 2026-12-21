import { Suspense } from 'react';
import { AdminOrganizerDetailClient } from '@/components/admin/organizers/admin-organizer-detail-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function AdminOrganizerDetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const rawReturnTo = Array.isArray(query.returnTo)
    ? query.returnTo[0]
    : query.returnTo;

  return (
    <AdminOrganizerDetailClient userId={Number(id)} returnTo={rawReturnTo} />
  );
}

export default function AdminOrganizerDetailPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-5xl space-y-6">
            <Skeleton className="h-16 w-full rounded-xl" />
            <div className="grid gap-6 lg:grid-cols-3">
              <Skeleton className="h-64 w-full rounded-xl lg:col-span-2" />
              <Skeleton className="h-56 w-full rounded-xl" />
            </div>
          </div>
        }
      >
        <AdminOrganizerDetailLoader
          params={props.params}
          searchParams={props.searchParams}
        />
      </Suspense>
    </RoleGuard>
  );
}
