import { AdminPayoutsClient } from '@/components/admin/payouts/admin-payouts-client';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminPayoutsPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminPayoutsClient />
    </RoleGuard>
  );
}
