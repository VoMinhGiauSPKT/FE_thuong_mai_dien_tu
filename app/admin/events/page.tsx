import { Suspense } from 'react';
import { AdminEventsWorkspace } from '@/components/admin/events/admin-events-workspace';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminEventsPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <DataTableSkeleton columnCount={7} rowCount={6} filterCount={2} />
        }
      >
        <AdminEventsWorkspace />
      </Suspense>
    </RoleGuard>
  );
}
