import { Suspense } from 'react';
import { AdminCategoriesTable } from '@/components/admin/catalog/admin-categories-table';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminCatalogPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <DataTableSkeleton columnCount={5} rowCount={6} filterCount={2} />
        }
      >
        <AdminCategoriesTable />
      </Suspense>
    </RoleGuard>
  );
}

