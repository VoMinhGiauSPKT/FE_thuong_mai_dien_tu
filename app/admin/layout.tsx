import { Suspense, type CSSProperties, type ReactNode } from 'react';
import { AdminHeader, AdminSidebar } from '@/components/admin/admin-sidebar';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider
      style={
        {
          '--sidebar-width': '18rem',
        } as CSSProperties
      }
    >
      <Suspense fallback={null}>
        <AdminSidebar />
      </Suspense>

      <SidebarInset>
        <Suspense fallback={null}>
          <AdminHeader />
        </Suspense>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}
