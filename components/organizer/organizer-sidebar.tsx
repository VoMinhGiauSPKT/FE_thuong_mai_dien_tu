'use client';

import { BarChart3, Building2, Calendar, Users } from 'lucide-react';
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
    href: '/organizer/staff',
    label: 'Nhân viên',
    icon: Users,
  },
];

export function OrganizerSidebar() {
  const organizationName = useAuthStore(
    (state) => state.user?.organizationName,
  );

  return (
    <WorkspaceSidebar
      brandHref="/organizer"
      brandTitle="EventHub Studio"
      brandSubtitle={organizationName || 'Nhà tổ chức'}
      brandIcon={Building2}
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
