import { RoleGuard } from '@/components/guards/role-guard';
import { StaffReportsList } from '@/components/staff/reports/staff-reports-list';

export default function StaffReportsPage() {
  return (
    <RoleGuard allowedRoles={['STAFF']}>
      <StaffReportsList />
    </RoleGuard>
  );
}
