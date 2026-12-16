'use client';

import { useEffect, useState } from 'react';
import { CalendarDays, Hash, Mail, Phone, User } from 'lucide-react';
import { toast } from 'sonner';
import { RoleGuard } from '@/components/role-guard';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';
import type { AuthUser } from '@/types/auth';

function ProfileInfoContent() {
  const storeUser = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [profile, setProfile] = useState<AuthUser | null>(storeUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function loadProfile() {
      try {
        const fresh = await authService.getMe();
        if (ignore) return;
        setProfile(fresh);
        setUser(fresh);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải thông tin cá nhân',
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadProfile();

    return () => {
      ignore = true;
    };
  }, [setUser]);

  const data = profile ?? storeUser;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 rounded-xl border border-border bg-card p-6 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Hash className="size-4" />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Mã khách hàng</p>
            {loading && !data ? (
              <Skeleton className="h-5 w-20" />
            ) : (
              <p className="font-medium">#{data?.id}</p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <User className="size-4" />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Tên khách hàng</p>
            {loading && !data ? (
              <Skeleton className="h-5 w-40" />
            ) : (
              <p className="font-medium">{data?.fullName}</p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Mail className="size-4" />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Email</p>
            {loading && !data ? (
              <Skeleton className="h-5 w-48" />
            ) : (
              <p className="font-medium">{data?.email}</p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <Phone className="size-4" />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Số điện thoại</p>
            {loading && !data ? (
              <Skeleton className="h-5 w-32" />
            ) : (
              <p className="font-medium">{data?.phone || 'Chưa cập nhật'}</p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3 sm:col-span-2">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
            <CalendarDays className="size-4" />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">Ngày tạo tài khoản</p>
            {loading && !data?.createdAt ? (
              <Skeleton className="h-5 w-44" />
            ) : (
              <p className="font-medium">{formatDateTime(data?.createdAt)}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfileInfoPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <ProfileInfoContent />
    </RoleGuard>
  );
}
