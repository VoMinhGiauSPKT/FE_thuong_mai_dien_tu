import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerComplaintsClient } from '@/components/organizer/complaints/organizer-complaints-client';

export default function OrganizerComplaintsPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <OrganizerComplaintsClient />
    </RoleGuard>
  );
}
