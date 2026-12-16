import { RoleGuard } from '@/components/role-guard';
import { UnderDevelopment } from '@/components/under-development';

export default function OrganizerEventsPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <UnderDevelopment />
    </RoleGuard>
  );
}
