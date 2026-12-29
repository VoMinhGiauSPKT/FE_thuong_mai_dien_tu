import type { ReactNode } from 'react';
import { WorkspaceLayoutShell } from '@/components/shared/workspace-layout';
import { StaffHeader, StaffSidebar } from '@/components/staff/staff-sidebar';

export default function StaffLayout({ children }: { children: ReactNode }) {
  return (
    <WorkspaceLayoutShell sidebar={<StaffSidebar />} header={<StaffHeader />}>
      {children}
    </WorkspaceLayoutShell>
  );
}
