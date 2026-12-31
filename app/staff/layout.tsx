import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { WorkspaceLayoutShell } from '@/components/shared/workspace-layout';
import { StaffHeader, StaffSidebar } from '@/components/staff/staff-sidebar';

export default function StaffLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <RoleGuard allowedRoles={['STAFF', 'ORGANIZER', 'ADMIN']} />
      <WorkspaceLayoutShell sidebar={<StaffSidebar />} header={<StaffHeader />}>
        {children}
      </WorkspaceLayoutShell>
    </>
  );
}
