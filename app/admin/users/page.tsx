import { Suspense } from 'react';
import { AdminUsersTable } from '@/components/admin/users/admin-users-table';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminUsersPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <DataTableSkeleton columnCount={7} rowCount={6} filterCount={5} />
        }
      >
        <AdminUsersTable />
      </Suspense>
    </RoleGuard>
  );
}
