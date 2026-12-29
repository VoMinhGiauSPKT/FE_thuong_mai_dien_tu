import type { ReactNode } from 'react';
import { AdminHeader, AdminSidebar } from '@/components/admin/admin-sidebar';
import { WorkspaceLayoutShell } from '@/components/shared/workspace-layout';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <WorkspaceLayoutShell sidebar={<AdminSidebar />} header={<AdminHeader />}>
      {children}
    </WorkspaceLayoutShell>
  );
}
