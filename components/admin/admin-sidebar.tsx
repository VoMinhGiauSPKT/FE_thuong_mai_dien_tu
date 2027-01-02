'use client';

import {
  BarChart3,
  Building2,
  Calendar,
  FolderKanban,
  Megaphone,
  MessageSquareWarning,
  TicketPercent,
  Users,
  Wallet,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  WorkspaceHeader,
  WorkspaceSidebar,
  type WorkspaceNavItem,
} from '@/components/shared/workspace-sidebar';
import { useAdminComplaintsStore } from '@/stores/admin-complaints.store';

export type AdminNavItem = WorkspaceNavItem;

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    href: '/admin',
    label: 'Doanh thu',
    icon: BarChart3,
  },
  {
    href: '/admin/catalog',
    label: 'Danh mục',
    icon: FolderKanban,
  },
  {
    href: '/admin/events',
    label: 'Sự kiện',
    icon: Calendar,
  },
  {
    href: '/admin/banners',
    label: 'Banner',
    icon: Megaphone,
  },
  {
    href: '/admin/payouts',
    label: 'Giải ngân',
    icon: Wallet,
  },
  {
    href: '/admin/users',
    label: 'Người Dùng',
    icon: Users,
  },
  {
    href: '/admin/organizers',
    label: 'Nhà tổ chức',
    icon: Building2,
  },
  {
    href: '/admin/vouchers',
    label: 'Voucher',
    icon: TicketPercent,
  },
  {
    href: '/admin/complaints',
    label: 'Khiếu nại',
    icon: MessageSquareWarning,
  },
];

export function AdminSidebar() {
  return (
    <WorkspaceSidebar
      brandHref="/admin"
      brandTitle="DGT CMS"
      brandSubtitle="Quản trị viên"
      groupLabel="Quản trị hệ thống"
      navItems={ADMIN_NAV_ITEMS}
    />
  );
}

export function AdminHeader() {
  const pathname = usePathname();
  const activeComplaintLabel = useAdminComplaintsStore(
    (state) => state.activeComplaintLabel,
  );

  const detailLabel = pathname.startsWith('/admin/complaints/')
    ? activeComplaintLabel || 'Chi tiết khiếu nại'
    : pathname.startsWith('/admin/payouts/')
      ? 'Chi tiết giải ngân'
      : pathname.startsWith('/admin/banners/')
        ? 'Chi tiết banner'
        : null;

  return (
    <WorkspaceHeader
      groupLabel="Quản trị hệ thống"
      navItems={ADMIN_NAV_ITEMS}
      detailLabel={detailLabel}
    />
  );
}
