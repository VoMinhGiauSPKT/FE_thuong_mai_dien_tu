import { Suspense, type CSSProperties, type ReactNode } from 'react';
import {
  OrganizerHeader,
  OrganizerSidebar,
} from '@/components/organizer/organizer-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export default function OrganizerLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': '18rem',
        } as CSSProperties
      }
    >
      <Suspense fallback={null}>
        <OrganizerSidebar />
      </Suspense>

      <SidebarInset className="min-w-0">
        <Suspense fallback={null}>
          <OrganizerHeader />
        </Suspense>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
