import { RoleGuard } from '@/components/guards/role-guard';
import { CheckInEventsClient } from '@/components/staff/check-in-events-client';

export default function StaffCheckInPage() {
  return (
    <RoleGuard allowedRoles={['STAFF', 'ORGANIZER', 'ADMIN']}>
      <CheckInEventsClient />
    </RoleGuard>
  );
}
