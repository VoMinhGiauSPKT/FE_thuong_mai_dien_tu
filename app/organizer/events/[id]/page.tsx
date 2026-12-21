import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerEventDetailClient } from '@/components/organizer/events/organizer-event-detail-client';
import { Skeleton } from '@/components/ui/skeleton';

async function OrganizerEventDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrganizerEventDetailClient eventId={Number(id)} />;
}

export default function OrganizerEventDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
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
        <OrganizerEventDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
