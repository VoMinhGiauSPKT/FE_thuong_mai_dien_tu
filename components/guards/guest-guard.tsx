'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getHomeRouteByRole } from '@/lib/role-routes';
import { useAuthStore } from '@/stores/auth.store';

export function GuestGuard() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    if (isInitialized && user) {
      router.replace(getHomeRouteByRole(user.role));
    }
  }, [isInitialized, user, router]);

  if (isInitialized && user) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background text-sm text-muted-foreground">
        Đang chuyển hướng...
      </div>
    );
  }

  return null;
}
