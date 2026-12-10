import { RoleGuard } from '@/components/role-guard';
import { RoleWorkspace } from '@/components/role-workspace';

export default function AdminPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <RoleWorkspace title="AdminPage" />
    </RoleGuard>
  );
}
