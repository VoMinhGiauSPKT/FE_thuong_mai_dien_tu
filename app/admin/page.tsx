import { AdminDashboardClient } from '@/components/admin/dashboard/admin-dashboard-client';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminDashboardClient />
    </RoleGuard>
  );
}
