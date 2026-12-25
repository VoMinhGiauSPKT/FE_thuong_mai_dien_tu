import { Suspense } from 'react';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerVouchersTable } from '@/components/organizer/vouchers/organizer-vouchers-table';

export default function OrganizerVouchersPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <Suspense fallback={<DataTableSkeleton columnCount={8} rowCount={6} />}>
        <OrganizerVouchersTable />
      </Suspense>
    </RoleGuard>
  );
}
