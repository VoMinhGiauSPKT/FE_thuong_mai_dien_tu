import { RoleGuard } from '@/components/guards/role-guard';
import { UnderDevelopment } from '@/components/shared/under-development';

export default function AdminEventApprovalsPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <UnderDevelopment />
    </RoleGuard>
  );
}
