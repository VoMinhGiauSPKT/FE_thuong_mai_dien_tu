import { Suspense } from 'react';
import { AdminEventDetailClient } from '@/components/admin/events/admin-event-detail-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function AdminEventDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminEventDetailClient eventId={Number(id)} />;
}

export default function AdminEventDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-6xl space-y-6">
            <Skeleton className="h-14 w-full rounded-xl" />
            <div className="grid gap-6 lg:grid-cols-3">
              <Skeleton className="aspect-video w-full rounded-xl lg:col-span-2" />
              <Skeleton className="h-56 w-full rounded-xl" />
            </div>
          </div>
        }
      >
        <AdminEventDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
