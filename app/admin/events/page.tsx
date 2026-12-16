import { RoleGuard } from '@/components/guards/role-guard';
import { UnderDevelopment } from '@/components/shared/under-development';

export default function AdminEventsPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <UnderDevelopment />
    </RoleGuard>
  );
}
