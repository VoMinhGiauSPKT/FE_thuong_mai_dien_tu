import { Suspense } from 'react';
import { AdminVouchersTabs } from '@/components/admin/vouchers/admin-vouchers-tabs';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminVouchersPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense fallback={<DataTableSkeleton columnCount={8} rowCount={6} />}>
        <AdminVouchersTabs />
      </Suspense>
    </RoleGuard>
  );
}
