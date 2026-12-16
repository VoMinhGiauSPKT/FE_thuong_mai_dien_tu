import { RoleGuard } from '@/components/role-guard';
import { UnderDevelopment } from '@/components/under-development';

export default function AdminRevenuePage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <UnderDevelopment />
    </RoleGuard>
  );
}
