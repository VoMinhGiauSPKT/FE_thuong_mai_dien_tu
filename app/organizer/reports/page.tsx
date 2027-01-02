import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerStaffReportsClient } from '@/components/organizer/reports/organizer-staff-reports-client';

export default function OrganizerReportsPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <OrganizerStaffReportsClient />
    </RoleGuard>
  );
}
