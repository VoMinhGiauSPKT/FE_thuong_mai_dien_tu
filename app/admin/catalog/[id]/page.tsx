import { Suspense } from 'react';
import { CategoryDetailClient } from '@/components/admin/catalog/category-detail-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function CategoryDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CategoryDetailClient categoryId={Number(id)} />;
}

export default function AdminCatalogDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <div className="mx-auto max-w-2xl space-y-4">
            <Skeleton className="h-8 w-56" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        }
      >
        <CategoryDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
