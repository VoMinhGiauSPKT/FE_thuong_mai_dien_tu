import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { EditOrganizerEventClient } from '@/components/organizer/events/edit-organizer-event-client';
import { Skeleton } from '@/components/ui/skeleton';

async function EditOrganizerEventLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditOrganizerEventClient eventId={Number(id)} />;
}

export default function EditOrganizerEventPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-6xl space-y-6">
            <Skeleton className="h-14 w-full rounded-xl" />
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <Skeleton className="aspect-video w-full rounded-xl" />
                <Skeleton className="h-96 w-full rounded-xl" />
              </div>
              <div className="space-y-4">
                <Skeleton className="h-48 w-full rounded-xl" />
                <Skeleton className="h-96 w-full rounded-xl" />
              </div>
            </div>
          </div>
        }
      >
        <EditOrganizerEventLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
