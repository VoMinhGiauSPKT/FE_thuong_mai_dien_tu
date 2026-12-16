import { RoleGuard } from '@/components/role-guard';
import { UnderDevelopment } from '@/components/under-development';

export default function AdminEventsPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <UnderDevelopment />
    </RoleGuard>
  );
}
