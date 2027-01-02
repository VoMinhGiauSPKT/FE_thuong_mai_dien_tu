import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { StaffReportCreateClient } from '@/components/staff/reports/staff-report-create-client';
import { Skeleton } from '@/components/ui/skeleton';

export default function StaffReportCreatePage() {
  return (
    <RoleGuard allowedRoles={['STAFF']}>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        }
      >
        <StaffReportCreateClient />
      </Suspense>
    </RoleGuard>
  );
}
