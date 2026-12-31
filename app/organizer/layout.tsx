import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import {
  OrganizerHeader,
  OrganizerSidebar,
} from '@/components/organizer/organizer-sidebar';
import { WorkspaceLayoutShell } from '@/components/shared/workspace-layout';

export default function OrganizerLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <RoleGuard allowedRoles={['ORGANIZER']} />
      <WorkspaceLayoutShell
        sidebar={<OrganizerSidebar />}
        header={<OrganizerHeader />}
      >
        {children}
      </WorkspaceLayoutShell>
    </>
  );
}
