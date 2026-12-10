'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RefreshCw, ShieldAlert, ShieldCheck, UserCheck } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/stores/auth.store';
import type { AuthUser } from '@/types/auth';

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  const [freshProfile, setFreshProfile] = useState<AuthUser | null>(null);
  const [meLoading, setMeLoading] = useState(false);
  const [meError, setMeError] = useState<string | null>(null);

  const [adminResult, setAdminResult] = useState<string | null>(null);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);

  const handleFetchMe = async () => {
    setMeLoading(true);
    setMeError(null);
    try {
      const data = await authService.getMe();
      setFreshProfile(data);
    } catch (err) {
      setMeError(
        err instanceof Error ? err.message : 'Không tải được hồ sơ cá nhân',
      );
    } finally {
      setMeLoading(false);
    }
  };

  const handleTestAdmin = async () => {
    setAdminLoading(true);
    setAdminResult(null);
    setAdminError(null);
    try {
      const data = await authService.testAdminOnly();
      setAdminResult(data.message);
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : 'Không có quyền truy cập',
      );
    } finally {
      setAdminLoading(false);
    }
  };

  if (!isInitialized) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-sm text-muted-foreground">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Bạn chưa đăng nhập</h1>
        <p className="text-sm text-muted-foreground">
          Vui lòng đăng nhập để xem thông tin cá nhân và kiểm tra phân quyền.
        </p>
        <Link href="/login" className={buttonVariants({ variant: 'default' })}>
          Đi tới trang Đăng nhập
        </Link>
      </div>
    );
  }

  const profileData = freshProfile ?? user;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hồ sơ cá nhân</h1>
          <p className="text-sm text-muted-foreground">
            Thông tin tài khoản được đồng bộ trực tiếp với Backend NestJS
          </p>
        </div>
        <Badge variant="outline" className="px-3 py-1 text-xs font-semibold">
          Vai trò: {profileData.role}
        </Badge>
      </div>

      <div className="grid gap-4 rounded-xl border border-border bg-card p-6 sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">ID người dùng</p>
          <p className="font-medium">#{profileData.id}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Họ và tên</p>
          <p className="font-medium">{profileData.fullName}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Email</p>
          <p className="font-medium">{profileData.email}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Số điện thoại</p>
          <p className="font-medium">{profileData.phone || 'Chưa cập nhật'}</p>
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 font-semibold">
          <UserCheck className="size-4" />
          Kiểm tra API bảo vệ & Phân quyền RBAC
        </h2>

        <div className="flex flex-wrap gap-3">
          <Button
            variant="outline"
            onClick={handleFetchMe}
            disabled={meLoading}
            className="gap-2"
          >
            <RefreshCw className={`size-4 ${meLoading ? 'animate-spin' : ''}`} />
            Gọi GET /auth/me
          </Button>

          <Button
            variant="secondary"
            onClick={handleTestAdmin}
            disabled={adminLoading}
            className="gap-2"
          >
            <ShieldCheck className="size-4" />
            Test GET /auth/admin-only
          </Button>
        </div>

        {meError && (
          <p className="text-sm text-destructive">Lỗi /auth/me: {meError}</p>
        )}
        {freshProfile && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            GET /auth/me thành công — dữ liệu mới nhất cho{' '}
            <strong>{freshProfile.email}</strong> ({freshProfile.role})
          </div>
        )}

        {adminResult && (
          <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            <ShieldCheck className="size-4 shrink-0" />
            <span>200 OK: {adminResult}</span>
          </div>
        )}
        {adminError && (
          <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <ShieldAlert className="size-4 shrink-0" />
            <span>Bị chặn (403): {adminError}</span>
          </div>
        )}
      </div>
    </div>
  );
}
