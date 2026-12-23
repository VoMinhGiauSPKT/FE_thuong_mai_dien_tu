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
          <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
            <Skeleton className="h-14 w-full rounded-xl" />
            <div className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-4 lg:col-span-2">
                <Skeleton className="aspect-video w-full rounded-xl" />
                <Skeleton className="h-56 w-full rounded-xl" />
              </div>
              <div className="space-y-4">
                <Skeleton className="h-44 w-full rounded-xl" />
                <Skeleton className="h-64 w-full rounded-xl" />
              </div>
            </div>
          </div>
        }
      >
        <PublicEventDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
