import { Suspense } from 'react';
import { PublicEventDetail } from '@/components/events/public-event-detail';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function PublicEventDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <PublicEventDetail slug={slug} />;
}

export default function PublicEventDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-80 w-full rounded-2xl" />
            <div className="grid gap-6 lg:grid-cols-3">
              <Skeleton className="h-64 rounded-xl lg:col-span-2" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          </div>
        }
      >
        <PublicEventDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
