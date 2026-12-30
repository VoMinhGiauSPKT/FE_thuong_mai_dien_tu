'use client';

import { ArrowLeft, LogOut } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Fragment, type ComponentType, type ReactNode } from 'react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/shared/brand-logo';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button, buttonVariants } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { useAuthStore } from '@/stores/auth.store';

export interface WorkspaceNavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

function findActiveNavItem(
  pathname: string,
  navItems: readonly WorkspaceNavItem[],
): WorkspaceNavItem {
  const exact = navItems.find((item) => item.href === pathname);
  if (exact) return exact;

  // Match deepest nested prefix (skip root hub route which shares prefix with all sub-routes)
  const prefixMatch = navItems
    .slice(1)
    .filter((item) => pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];

  return prefixMatch ?? navItems[0];
}

interface WorkspaceSidebarProps {
  brandHref: string;
  brandTitle: string;
  brandSubtitle: string;
  groupLabel: string;
  navItems: readonly WorkspaceNavItem[];
  backToCustomerHref?: string;
  sidebarClassName?: string;
  brandIcon?: ReactNode;
  hideFooter?: boolean;
  sticky?: boolean;
}

export function WorkspaceSidebar({
  brandHref,
  brandTitle,
  brandSubtitle,
  groupLabel,
  navItems,
  backToCustomerHref,
  sidebarClassName,
  brandIcon,
  hideFooter = false,
  sticky = false,
}: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { isMobile, state, setOpenMobile } = useSidebar();

  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const logout = useAuthStore((state) => state.logout);

  const closeMobileSidebar = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  const activeItem = findActiveNavItem(pathname, navItems);

  const handleLogout = async () => {
    closeMobileSidebar();
    try {
      await logout();
      toast.success('Đã đăng xuất');
    } catch {
      toast.info('Phiên đăng nhập đã được xóa');
    } finally {
      router.push('/login');
    }
  };

  const sidebarInner = (
    <>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href={brandHref} onClick={closeMobileSidebar} />}
            >
              {brandIcon ?? (
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-card p-1 ring-1 ring-border/70">
                  <BrandLogo className="h-full" />
                </div>
              )}
              <div className="flex flex-col gap-0.5 leading-none">
                <span className="font-medium">{brandTitle}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {brandSubtitle}
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{groupLabel}</SidebarGroupLabel>
          <SidebarMenu className="gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem.href === item.href;

              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    isActive={isActive}
                    render={
                      <Link href={item.href} onClick={closeMobileSidebar} />
                    }
                  >
                    <Icon className="size-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {!hideFooter ? (
        <SidebarFooter className="border-t border-sidebar-border pt-3">
          {user && (
            <div className="px-2 pb-1">
              <p className="truncate text-sm font-medium">{user.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
          )}
          {backToCustomerHref ? (
            <Link
              href={backToCustomerHref}
              onClick={closeMobileSidebar}
              className={buttonVariants({
                variant: 'outline',
                size: 'sm',
                className: 'w-full justify-start gap-2',
              })}
            >
              <ArrowLeft className="size-4" />
              Về trang khách hàng
            </Link>
          ) : null}
          <Button
            variant="destructive"
            size="sm"
            disabled={isLoading}
            onClick={handleLogout}
            className="w-full justify-start gap-2"
          >
            <LogOut className="size-4" />
            Đăng xuất
          </Button>
        </SidebarFooter>
      ) : null}
    </>
  );

  if (sticky && !isMobile) {
    return (
      <aside
        data-slot="sidebar"
        data-state={state}
        className={`hidden shrink-0 self-start transition-[width,padding,opacity] duration-200 ease-linear md:block ${
          state === 'collapsed'
            ? 'w-0 overflow-hidden p-0 opacity-0'
            : 'sticky top-16 h-[calc(100svh-4rem)] w-(--sidebar-width) p-2'
        }`}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="flex size-full flex-col rounded-lg bg-sidebar text-sidebar-foreground shadow-sm ring-1 ring-sidebar-border"
        >
          {sidebarInner}
        </div>
      </aside>
    );
  }

  return (
    <Sidebar variant="floating" className={sidebarClassName}>
      {sidebarInner}
    </Sidebar>
  );
}

interface WorkspaceHeaderProps {
  groupLabel: string;
  navItems: readonly WorkspaceNavItem[];
  detailLabel?: string | null;
}

export function WorkspaceHeader({
  groupLabel,
  navItems,
  detailLabel = null,
}: WorkspaceHeaderProps) {
  const pathname = usePathname();
  const currentItem = findActiveNavItem(pathname, navItems);
  const showDetailBreadcrumb = Boolean(
    detailLabel && pathname.startsWith(`${currentItem.href}/`),
  );

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator
        orientation="vertical"
        className="mr-2 data-vertical:h-4 data-vertical:self-auto"
      />
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem className="hidden md:block">
            <span className="text-muted-foreground">{groupLabel}</span>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden md:block" />
          <BreadcrumbItem>
            {showDetailBreadcrumb ? (
              <BreadcrumbLink render={<Link href={currentItem.href} />}>
                {currentItem.label}
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage>{currentItem.label}</BreadcrumbPage>
            )}
          </BreadcrumbItem>
          {showDetailBreadcrumb ? (
            <Fragment>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage className="max-w-xs truncate">
                  {detailLabel}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </Fragment>
          ) : null}
        </BreadcrumbList>
      </Breadcrumb>
    </header>
  );
}
