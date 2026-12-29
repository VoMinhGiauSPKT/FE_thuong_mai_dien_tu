import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { CustomerComplaintWorkspace } from '@/components/profile/complaints/customer-complaint-workspace';
import { Skeleton } from '@/components/ui/skeleton';

async function CustomerComplaintDetailLoader({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const parsedId = Number(eventId);
  return <CustomerComplaintWorkspace key={parsedId} eventId={parsedId} />;
}

export default function ProfileComplaintDetailPage(props: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-9 w-44" />
            <Skeleton className="h-32 w-full rounded-xl" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        }
      >
        <CustomerComplaintDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
