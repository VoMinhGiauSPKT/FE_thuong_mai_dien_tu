import { RoleGuard } from '@/components/guards/role-guard';
import { UnderDevelopment } from '@/components/shared/under-development';

export default function OrganizerEventsPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <UnderDevelopment />
    </RoleGuard>
  );
}
