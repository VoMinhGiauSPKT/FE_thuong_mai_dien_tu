import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { EventCheckInClient } from '@/components/staff/event-check-in-client';
import { Skeleton } from '@/components/ui/skeleton';

async function EventCheckInLoader({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const parsedId = Number(eventId);
  return <EventCheckInClient key={parsedId} eventId={parsedId} />;
}

export default function StaffEventCheckInPage(props: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['STAFF', 'ORGANIZER', 'ADMIN']}>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 sm:px-6">
            <Skeleton className="h-10 w-44" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        }
      >
        <EventCheckInLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
