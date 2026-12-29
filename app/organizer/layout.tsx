import type { ReactNode } from 'react';
import {
  OrganizerHeader,
  OrganizerSidebar,
} from '@/components/organizer/organizer-sidebar';
import { WorkspaceLayoutShell } from '@/components/shared/workspace-layout';

export default function OrganizerLayout({ children }: { children: ReactNode }) {
  return (
    <WorkspaceLayoutShell
      sidebar={<OrganizerSidebar />}
      header={<OrganizerHeader />}
    >
      {children}
    </WorkspaceLayoutShell>
  );
}
