import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { CustomerComplaintWorkspace } from '@/components/profile/complaints/customer-complaint-workspace';
import { Skeleton } from '@/components/ui/skeleton';
import type { ComplaintTarget } from '@/types/complaint';

async function CustomerComplaintDetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string }>;
  searchParams?: Promise<{ target?: string }>;
}) {
  const { eventId } = await params;
  const resolvedSearch = searchParams ? await searchParams : undefined;
  const parsedId = Number(eventId);
  const initialTarget: ComplaintTarget =
    resolvedSearch?.target?.toUpperCase() === 'ADMIN' ? 'ADMIN' : 'ORGANIZER';
  return (
    <CustomerComplaintWorkspace
      key={`${parsedId}-${initialTarget}`}
      eventId={parsedId}
      initialTarget={initialTarget}
    />
  );
}

export default function ProfileComplaintDetailPage(props: {
  params: Promise<{ eventId: string }>;
  searchParams?: Promise<{ target?: string }>;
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
        <CustomerComplaintDetailLoader
          params={props.params}
          searchParams={props.searchParams}
        />
      </Suspense>
    </RoleGuard>
  );
}
