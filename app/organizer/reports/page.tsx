import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerStaffReportsClient } from '@/components/organizer/reports/organizer-staff-reports-client';
import { Skeleton } from '@/components/ui/skeleton';

export default function OrganizerReportsPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <OrganizerStaffReportsClient />
      </Suspense>
    </RoleGuard>
  );
}
