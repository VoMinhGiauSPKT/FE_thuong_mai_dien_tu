'use client';

import Link from 'next/link';
import { ArrowRight, CheckCircle2, UserCircle2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth.store';

export function HomeAuthStatus() {
  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  if (!isInitialized) {
    return (
      <div className="h-24 animate-pulse rounded-xl border border-border bg-muted/40" />
    );
  }

  if (user) {
    return (
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold text-zinc-900">
                Xin chào, {user.fullName}
              </p>
              <Badge variant="outline">{user.role}</Badge>
            </div>
            <p className="text-sm text-zinc-600">
              Bạn đã đăng nhập bằng {user.email}. Hãy thử bấm F5 hoặc vào mục Cá
              nhân để kiểm tra phiên Refresh Token tự động.
            </p>
          </div>
        </div>
        <Link
          href="/profile"
          className={buttonVariants({ variant: 'default', className: 'gap-2 shrink-0' })}
        >
          Trang cá nhân
          <ArrowRight className="size-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <UserCircle2 className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        <div className="space-y-1">
          <p className="font-semibold">Bạn chưa đăng nhập</p>
          <p className="text-sm text-muted-foreground">
            Đăng ký 3 tài khoản (ADMIN, ORGANIZER, CUSTOMER) và đăng nhập để
            hoàn thành Chặng 1.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <Link
          href="/login"
          className={buttonVariants({ variant: 'outline' })}
        >
          Đăng nhập
        </Link>
        <Link
          href="/register"
          className={buttonVariants({ variant: 'default' })}
        >
          Đăng ký ngay
        </Link>
      </div>
    </div>
  );
}
