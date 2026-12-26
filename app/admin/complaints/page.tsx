import { Suspense } from 'react';
import { AdminComplaintsTable } from '@/components/admin/complaints/admin-complaints-table';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminComplaintsPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <DataTableSkeleton columnCount={6} rowCount={6} filterCount={2} />
        }
      >
        <AdminComplaintsTable />
      </Suspense>
    </RoleGuard>
  );
}
