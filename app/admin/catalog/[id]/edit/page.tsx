import { Suspense } from 'react';
import { EditCategoryClient } from '@/components/admin/catalog/edit-category-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function EditCategoryLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditCategoryClient categoryId={Number(id)} />;
}

export default function AdminCatalogEditPage(props: {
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
        <EditCategoryLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
