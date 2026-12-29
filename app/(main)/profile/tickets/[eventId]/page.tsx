import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { EventTicketsDetailClient } from '@/components/profile/tickets/event-tickets-detail-client';
import { Skeleton } from '@/components/ui/skeleton';

async function EventTicketsDetailLoader({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const parsedId = Number(eventId);
  return <EventTicketsDetailClient key={parsedId} eventId={parsedId} />;
}

export default function EventTicketsDetailPage(props: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        }
      >
        <EventTicketsDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
