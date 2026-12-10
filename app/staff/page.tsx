import { RoleGuard } from '@/components/role-guard';
import { RoleWorkspace } from '@/components/role-workspace';

export default function StaffPage() {
  return (
    <RoleGuard allowedRoles={['STAFF']}>
      <RoleWorkspace title="StaffPage" />
    </RoleGuard>
  );
}
