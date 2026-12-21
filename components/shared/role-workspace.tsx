'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth.store';

interface RoleWorkspaceProps {
  title: string;
  backHref?: string;
  backLabel?: string;
}

export function RoleWorkspace({
  title,
  backHref,
  backLabel,
}: RoleWorkspaceProps) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isLoading = useAuthStore((state) => state.isLoading);
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Đã đăng xuất');
    } catch {
      toast.info('Phiên đăng nhập đã được xóa');
    } finally {
      router.push('/login');
    }
  };

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-6">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-xl border border-border bg-card p-8 text-center shadow-sm">
        {user && <Badge variant="outline">{user.role}</Badge>}
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        {user && (
          <p className="text-sm text-muted-foreground">
            {user.fullName} ({user.email})
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
          {backHref ? (
            <Link
              href={backHref}
              className={buttonVariants({
                variant: 'outline',
                className: 'gap-2',
              })}
            >
              <ArrowLeft className="size-4" />
              {backLabel ?? 'Quay lại trang chủ'}
            </Link>
          ) : null}
          <Button
            variant="destructive"
            disabled={isLoading}
            onClick={handleLogout}
            className="gap-2"
          >
            <LogOut className="size-4" />
            Đăng xuất
          </Button>
        </div>
      </div>
    </div>
  );
}
