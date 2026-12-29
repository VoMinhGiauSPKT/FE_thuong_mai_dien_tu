'use client';

import {
  Handshake,
  History,
  MessageSquareWarning,
  Ticket,
  User,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  WorkspaceHeader,
  WorkspaceSidebar,
  type WorkspaceNavItem,
} from '@/components/shared/workspace-sidebar';
import { useProfileComplaintsStore } from '@/stores/profile-complaints.store';

export const PROFILE_NAV_ITEMS: readonly WorkspaceNavItem[] = [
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
  return (
    <WorkspaceSidebar
      brandHref="/profile"
      brandTitle="Tài khoản"
      brandSubtitle="Trung tâm cá nhân"
      groupLabel="Danh mục"
      navItems={PROFILE_NAV_ITEMS}
      sidebarClassName="top-16 h-[calc(100svh-4rem)]"
      hideFooter
      brandIcon={
        <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <User className="size-4" />
        </div>
      }
    />
  );
}

export function ProfileHeader() {
  const pathname = usePathname();
  const activeEventTitle = useProfileComplaintsStore(
    (state) => state.activeEventTitle,
  );

  const detailLabel = pathname.startsWith('/profile/complaints/')
    ? activeEventTitle || 'Chi tiết khiếu nại'
    : null;

  return (
    <WorkspaceHeader
      groupLabel="Tài khoản"
      navItems={PROFILE_NAV_ITEMS}
      detailLabel={detailLabel}
    />
  );
}
