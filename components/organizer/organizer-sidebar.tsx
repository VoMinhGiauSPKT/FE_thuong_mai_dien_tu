'use client';

import {
  BarChart3,
  Calendar,
  MessageSquareWarning,
  TicketPercent,
  Users,
} from 'lucide-react';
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
    href: '/organizer/complaints',
    label: 'Khiếu nại',
    icon: MessageSquareWarning,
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
  return (
    <WorkspaceHeader
      groupLabel="Nhà tổ chức"
      navItems={ORGANIZER_NAV_ITEMS}
    />
  );
}
