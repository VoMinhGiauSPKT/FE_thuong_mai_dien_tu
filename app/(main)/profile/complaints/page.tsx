import { Suspense } from 'react';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { RoleGuard } from '@/components/guards/role-guard';
import { CustomerComplaintsList } from '@/components/profile/complaints/customer-complaints-list';

export default function ProfileComplaintsPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <Suspense
        fallback={
          <DataTableSkeleton columnCount={5} rowCount={6} filterCount={2} />
        }
      >
        <CustomerComplaintsList />
      </Suspense>
    </RoleGuard>
  );
}
