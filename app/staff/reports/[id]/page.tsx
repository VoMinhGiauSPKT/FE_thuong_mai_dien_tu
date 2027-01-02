import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { StaffReportDetailClient } from '@/components/staff/reports/staff-report-detail-client';
import { Skeleton } from '@/components/ui/skeleton';

async function StaffReportDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StaffReportDetailClient reportId={Number(id)} />;
}

export default function StaffReportDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['STAFF']}>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 sm:px-6">
            <Skeleton className="h-8 w-44" />
            <Skeleton className="h-72 w-full rounded-xl" />
          </div>
        }
      >
        <StaffReportDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
