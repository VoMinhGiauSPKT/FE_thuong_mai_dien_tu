import { Suspense } from 'react';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerEventsWorkspace } from '@/components/organizer/events/organizer-events-workspace';

export default function OrganizerEventsPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <Suspense
        fallback={
          <DataTableSkeleton columnCount={6} rowCount={6} filterCount={2} />
        }
      >
        <OrganizerEventsWorkspace />
      </Suspense>
    </RoleGuard>
  );
}
