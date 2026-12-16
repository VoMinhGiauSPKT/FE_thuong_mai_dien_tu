import { Suspense } from 'react';
import { AdminOrganizersTable } from '@/components/admin/organizers/admin-organizers-table';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminOrganizersPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <DataTableSkeleton columnCount={5} rowCount={6} filterCount={2} />
        }
      >
        <AdminOrganizersTable />
      </Suspense>
    </RoleGuard>
  );
}
