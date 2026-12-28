'use client';

import type { ComponentType } from 'react';
import { Fragment } from 'react';
import {
  Handshake,
  History,
  MessageSquareWarning,
  Ticket,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Separator } from '@/components/ui/separator';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { useProfileComplaintsStore } from '@/stores/profile-complaints.store';

export interface ProfileNavItem {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

export const PROFILE_NAV_ITEMS: readonly ProfileNavItem[] = [
  {
    href: '/profile',
    label: 'Hồ sơ cá nhân',
    icon: User,
  },
  {
    href: '/profile/tickets',
    label: 'Vé của tôi',
    icon: Ticket,
  },
  {
    href: '/profile/orders',
    label: 'Lịch sử đơn hàng',
    icon: History,
  },
  {
    href: '/profile/complaints',
    label: 'Khiếu nại',
    icon: MessageSquareWarning,
  },
  {
    href: '/profile/partner',
    label: 'Trở thành đối tác',
    icon: Handshake,
  },
];

export function ProfileSidebar() {
  const pathname = usePathname();
  const { isMobile, setOpenMobile } = useSidebar();

  const closeMobileSidebar = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar variant="floating" className="top-16 h-[calc(100svh-4rem)]">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              render={<Link href="/profile" onClick={closeMobileSidebar} />}
            >
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <User className="size-4" />
              </div>
              <div className="flex flex-col gap-0.5 leading-none">
                <span className="font-medium">Tài khoản</span>
                <span className="text-xs text-muted-foreground">
                  Trung tâm cá nhân
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Danh mục</SidebarGroupLabel>
          <SidebarMenu className="gap-1">
            {PROFILE_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/profile'
                  ? pathname === '/profile'
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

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
    </Sidebar>
  );
}

export function ProfileHeader() {
  const pathname = usePathname();
  const activeEventTitle = useProfileComplaintsStore(
    (state) => state.activeEventTitle,
  );

  const currentItem =
    PROFILE_NAV_ITEMS.find((item) =>
      item.href === '/profile'
        ? pathname === '/profile'
        : pathname === item.href || pathname.startsWith(`${item.href}/`),
    ) ?? PROFILE_NAV_ITEMS[0];

  const isComplaintDetail = pathname.startsWith('/profile/complaints/');
  const detailLabel = isComplaintDetail
    ? activeEventTitle || 'Chi tiết khiếu nại'
    : null;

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
            <span className="text-muted-foreground">Tài khoản</span>
          </BreadcrumbItem>
          <BreadcrumbSeparator className="hidden md:block" />
          <BreadcrumbItem>
            {detailLabel ? (
              <BreadcrumbLink render={<Link href="/profile/complaints" />}>
                {currentItem.label}
              </BreadcrumbLink>
            ) : (
              <BreadcrumbPage>{currentItem.label}</BreadcrumbPage>
            )}
          </BreadcrumbItem>
          {detailLabel ? (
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
