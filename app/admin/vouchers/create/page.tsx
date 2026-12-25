import { AdminVoucherCreateClient } from '@/components/admin/vouchers/admin-voucher-create-client';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminVoucherCreatePage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminVoucherCreateClient />
    </RoleGuard>
  );
}
