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
          <div className="mx-auto max-w-4xl space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        }
      >
        <EditOrganizerEventLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
