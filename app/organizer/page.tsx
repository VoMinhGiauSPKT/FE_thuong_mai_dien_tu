import { RoleGuard } from '@/components/guards/role-guard';
import { UnderDevelopment } from '@/components/shared/under-development';

export default function OrganizerRevenuePage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <UnderDevelopment />
    </RoleGuard>
  );
}
