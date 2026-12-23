import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerDashboardClient } from '@/components/organizer/dashboard/organizer-dashboard-client';

export default function OrganizerPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <OrganizerDashboardClient />
    </RoleGuard>
  );
}
