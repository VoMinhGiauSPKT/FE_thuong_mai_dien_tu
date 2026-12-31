import type { ReactNode } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { ProfileHeader, ProfileSidebar } from '@/components/profile/profile-sidebar';
import { WorkspaceLayoutShell } from '@/components/shared/workspace-layout';

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} />
      <WorkspaceLayoutShell
        sidebar={<ProfileSidebar />}
        header={<ProfileHeader />}
        providerClassName="min-h-[calc(100svh-4rem)]"
      >
        {children}
      </WorkspaceLayoutShell>
    </>
  );
}
