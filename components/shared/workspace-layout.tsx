import { Suspense, type CSSProperties, type ReactNode } from 'react';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

interface WorkspaceLayoutShellProps {
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
  providerClassName?: string;
}

export function WorkspaceLayoutShell({
  sidebar,
  header,
  children,
  providerClassName,
}: WorkspaceLayoutShellProps) {
  return (
    <SidebarProvider
      className={providerClassName}
      style={
        {
          '--sidebar-width': '18rem',
        } as CSSProperties
      }
    >
      <Suspense fallback={null}>{sidebar}</Suspense>

      <SidebarInset className="min-w-0">
        <Suspense fallback={null}>{header}</Suspense>
        <div className="flex min-w-0 flex-1 flex-col gap-4 p-4 pt-0">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
