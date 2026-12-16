'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { setRefreshHandler, setSessionExpiredHandler } from '@/lib/api';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';

export function AuthInitializer() {
  const router = useRouter();
  const initAuth = useAuthStore((state) => state.initAuth);
  const setUser = useAuthStore((state) => state.setUser);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    setRefreshHandler(async () => {
      const refreshed = await authService.refreshSession();
      if (refreshed?.user) {
        setUser(refreshed.user);
      }
      return refreshed?.accessToken ?? null;
    });

    setSessionExpiredHandler(() => {
      const hadUser = useAuthStore.getState().user !== null;
      clearSession();
      if (hadUser) {
        toast.error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
      }
      router.replace('/login');
    });

    void initAuth();
  }, [initAuth, setUser, clearSession, router]);

  return null;
}