import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { StaffReportsList } from '@/components/staff/reports/staff-reports-list';
import { Skeleton } from '@/components/ui/skeleton';

export default function StaffReportsPage() {
  return (
    <RoleGuard allowedRoles={['STAFF']}>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <StaffReportsList />
      </Suspense>
    </RoleGuard>
  );
}
