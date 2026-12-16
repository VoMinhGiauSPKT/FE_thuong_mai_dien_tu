import { RoleGuard } from '@/components/guards/role-guard';
import { RoleWorkspace } from '@/components/shared/role-workspace';

export default function StaffPage() {
  return (
    <RoleGuard allowedRoles={['STAFF']}>
      <RoleWorkspace title="StaffPage" />
    </RoleGuard>
  );
}
