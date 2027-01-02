import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerStaffReportDetailClient } from '@/components/organizer/reports/organizer-staff-report-detail-client';
import { Skeleton } from '@/components/ui/skeleton';

async function OrganizerReportDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrganizerStaffReportDetailClient reportId={Number(id)} />;
}

export default function OrganizerReportDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-8 w-44" />
            <div className="grid gap-5 lg:grid-cols-3">
              <Skeleton className="h-80 rounded-xl lg:col-span-2" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          </div>
        }
      >
        <OrganizerReportDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
