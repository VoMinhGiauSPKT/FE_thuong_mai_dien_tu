'use client';

import {
  BarChart3,
  Building2,
  Calendar,
  CalendarCheck2,
  ScrollText,
  ShieldCheck,
  TicketPercent,
  Users,
} from 'lucide-react';
import {
  WorkspaceHeader,
  WorkspaceSidebar,
  type WorkspaceNavItem,
} from '@/components/shared/workspace-sidebar';

export type AdminNavItem = WorkspaceNavItem;

export const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  {
    href: '/admin',
    label: 'Doanh thu',
    icon: BarChart3,
  },
  {
    href: '/admin/event-approvals',
    label: 'Duyệt Sự kiện',
    icon: CalendarCheck2,
  },
  {
    href: '/admin/users',
    label: 'Quản lý Người dùng',
    icon: Users,
  },
  {
    href: '/admin/organizers',
    label: 'Nhà tổ chức',
    icon: Building2,
  },
  {
    href: '/admin/events',
    label: 'Sự kiện',
    icon: Calendar,
  },
  {
    href: '/admin/vouchers',
    label: 'Voucher',
    icon: TicketPercent,
  },
  {
    href: '/admin/logs',
    label: 'Nhật ký',
    icon: ScrollText,
  },
];

export function AdminSidebar() {
  return (
    <WorkspaceSidebar
      brandHref="/admin"
      brandTitle="EventHub CMS"
      brandSubtitle="Quản trị viên"
      brandIcon={ShieldCheck}
      groupLabel="Quản trị hệ thống"
      navItems={ADMIN_NAV_ITEMS}
    />
  );
}

export function AdminHeader() {
  return (
    <WorkspaceHeader
      groupLabel="Quản trị hệ thống"
      navItems={ADMIN_NAV_ITEMS}
    />
  );
}
