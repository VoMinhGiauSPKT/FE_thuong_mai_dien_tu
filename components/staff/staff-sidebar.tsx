'use client';

import { ClipboardList, QrCode } from 'lucide-react';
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
  {
    href: '/staff/reports',
    label: 'Báo cáo / Ghi chú',
    icon: ClipboardList,
  },
];

export function StaffSidebar() {
  const fullName = useAuthStore((state) => state.user?.fullName);

  return (
    <WorkspaceSidebar
      brandHref="/staff/check-in"
      brandTitle="DGT Check-in"
      brandSubtitle={fullName || 'Nhân viên soát vé'}
      groupLabel="Nhân viên"
      navItems={STAFF_NAV_ITEMS}
    />
  );
}

export function StaffHeader() {
  return <WorkspaceHeader groupLabel="Nhân viên" navItems={STAFF_NAV_ITEMS} />;
}
