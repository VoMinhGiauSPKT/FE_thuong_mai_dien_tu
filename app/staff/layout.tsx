import { Suspense, type CSSProperties, type ReactNode } from 'react';
import { StaffHeader, StaffSidebar } from '@/components/staff/staff-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export default function StaffLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': '18rem',
        } as CSSProperties
      }
    >
      <Suspense fallback={null}>
        <StaffSidebar />
      </Suspense>

      <SidebarInset>
        <Suspense fallback={null}>
          <StaffHeader />
        </Suspense>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
