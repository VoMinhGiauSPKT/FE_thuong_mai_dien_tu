'use client';

import {
  BarChart3,
  Calendar,
  ClipboardCheck,
  Megaphone,
  TicketPercent,
  Users,
} from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  WorkspaceHeader,
  WorkspaceSidebar,
  type WorkspaceNavItem,
} from '@/components/shared/workspace-sidebar';
import { useAuthStore } from '@/stores/auth.store';

export const ORGANIZER_NAV_ITEMS: readonly WorkspaceNavItem[] = [
  {
    href: '/organizer',
    label: 'Doanh thu',
    icon: BarChart3,
  },
  {
    href: '/organizer/events',
    label: 'Sự kiện',
    icon: Calendar,
  },
  {
    href: '/organizer/banners',
    label: 'Banner',
    icon: Megaphone,
  },
  {
    href: '/organizer/vouchers',
    label: 'Voucher',
    icon: TicketPercent,
  },
  {
    href: '/organizer/staff',
    label: 'Nhân viên',
    icon: Users,
  },
  {
    href: '/organizer/reports',
    label: 'Báo cáo',
    icon: ClipboardCheck,
  },
];

export function OrganizerSidebar() {
  const organizationName = useAuthStore(
    (state) => state.user?.organizationName,
  );

  return (
    <WorkspaceSidebar
      brandHref="/organizer"
      brandTitle="DGT Studio"
      brandSubtitle={organizationName || 'Nhà tổ chức'}
      groupLabel="Nhà tổ chức"
      navItems={ORGANIZER_NAV_ITEMS}
      backToCustomerHref="/"
    />
  );
}

export function OrganizerHeader() {
  const pathname = usePathname();
  const detailLabel =
    pathname === '/organizer/banners/create'
      ? 'Đăng ký banner'
      : pathname.startsWith('/organizer/banners/')
        ? 'Chi tiết banner'
        : null;

  return (
    <WorkspaceHeader
      groupLabel="Nhà tổ chức"
      navItems={ORGANIZER_NAV_ITEMS}
      detailLabel={detailLabel}
    />
  );
}
