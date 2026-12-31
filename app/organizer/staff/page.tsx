import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerStaffWorkspace } from '@/components/organizer/staff/organizer-staff-workspace';
import { Skeleton } from '@/components/ui/skeleton';

export default function OrganizerStaffPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <OrganizerStaffWorkspace />
      </Suspense>
    </RoleGuard>
  );
}
