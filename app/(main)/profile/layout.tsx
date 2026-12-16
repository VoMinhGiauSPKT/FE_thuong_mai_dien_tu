import type { CSSProperties, ReactNode } from 'react';
import { ProfileHeader, ProfileSidebar } from '@/components/profile/profile-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider
      className="min-h-[calc(100svh-4rem)]"
      style={
        {
          '--sidebar-width': '18rem',
        } as CSSProperties
      }
    >
      <ProfileSidebar />

      <SidebarInset>
        <ProfileHeader />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
