'use client';

import { QrCode, ShieldCheck } from 'lucide-react';
import {
  WorkspaceHeader,
  WorkspaceSidebar,
  type WorkspaceNavItem,
} from '@/components/shared/workspace-sidebar';
import { useAuthStore } from '@/stores/auth.store';

export const STAFF_NAV_ITEMS: readonly WorkspaceNavItem[] = [
  {
    href: '/staff/check-in',
    label: 'Quét vé / Check-in',
    icon: QrCode,
  },
];

export function StaffSidebar() {
  const fullName = useAuthStore((state) => state.user?.fullName);

  return (
    <WorkspaceSidebar
      brandHref="/staff/check-in"
      brandTitle="EventHub Check-in"
      brandSubtitle={fullName || 'Nhân viên soát vé'}
      brandIcon={ShieldCheck}
      groupLabel="Nhân viên"
      navItems={STAFF_NAV_ITEMS}
    />
  );
}

export function StaffHeader() {
  return <WorkspaceHeader groupLabel="Nhân viên" navItems={STAFF_NAV_ITEMS} />;
}
