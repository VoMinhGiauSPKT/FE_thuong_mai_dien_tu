import { Suspense } from 'react';
import { CategoryEventsClient } from '@/components/events/category-events-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function CategoryDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CategoryEventsClient slug={slug} />;
}

export default function CategoryDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
            <Skeleton className="h-24 w-full rounded-xl" />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-64 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          </div>
        }
      >
        <CategoryDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
