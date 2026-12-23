import { RoleGuard } from '@/components/guards/role-guard';
import { UnderDevelopment } from '@/components/shared/under-development';

export default function StaffHistoryPage() {
  return (
    <RoleGuard allowedRoles={['STAFF', 'ORGANIZER', 'ADMIN']}>
      <UnderDevelopment />
    </RoleGuard>
  );
}
