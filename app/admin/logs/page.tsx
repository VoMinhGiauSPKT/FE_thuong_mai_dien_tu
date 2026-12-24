import { AdminLogsClient } from '@/components/admin/logs/admin-logs-client';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminLogsPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminLogsClient />
    </RoleGuard>
  );
}
