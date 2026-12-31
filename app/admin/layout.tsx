import type { ReactNode } from 'react';
import { AdminHeader, AdminSidebar } from '@/components/admin/admin-sidebar';
import { RoleGuard } from '@/components/guards/role-guard';
import { WorkspaceLayoutShell } from '@/components/shared/workspace-layout';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <RoleGuard allowedRoles={['ADMIN']} />
      <WorkspaceLayoutShell sidebar={<AdminSidebar />} header={<AdminHeader />}>
        {children}
      </WorkspaceLayoutShell>
    </>
  );
}
