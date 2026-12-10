import { RoleGuard } from '@/components/role-guard';
import { RoleWorkspace } from '@/components/role-workspace';

export default function OrganizerPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <RoleWorkspace title="OrganizerPage" />
    </RoleGuard>
  );
}
