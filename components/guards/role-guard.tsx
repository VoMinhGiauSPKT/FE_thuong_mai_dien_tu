'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { getHomeRouteByRole } from '@/lib/role-routes';
import { useAuthStore } from '@/stores/auth.store';
import type { UserRole } from '@/types/auth';

interface RoleGuardProps {
  allowedRoles: UserRole[];
  allowGuest?: boolean;
  children: ReactNode;
}

export function RoleGuard({
  allowedRoles,
  allowGuest = false,
  children,
}: RoleGuardProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  const isAuthorized = user
    ? allowedRoles.includes(user.role)
    : allowGuest;

  useEffect(() => {
    if (!isInitialized) return;

    if (!user && !allowGuest) {
      router.replace('/login');
      return;
    }

    if (user && !allowedRoles.includes(user.role)) {
      router.replace(getHomeRouteByRole(user.role));
    }
  }, [isInitialized, user, allowGuest, allowedRoles, router]);

  if (!isInitialized || !isAuthorized) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-muted-foreground">
        Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  return <>{children}</>;
}
