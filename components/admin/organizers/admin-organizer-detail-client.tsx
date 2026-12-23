'use client';

import {
  ArrowLeft,
  Building2,
  CalendarDays,
  Check,
  ExternalLink,
  Globe,
  Lock,
  LockOpen,
  Mail,
  MessageSquareX,
  Phone,
  User,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import {
  type ApprovalActionState,
  OrganizerApprovalDialog,
} from '@/components/admin/organizers/organizer-approval-dialog';
import {
  PendingStatusBadge,
  RejectedStatusBadge,
} from '@/components/admin/organizers/organizer-status-badges';
import {
  UserStatusBadge,
  UserStatusDialog,
} from '@/components/shared/user-status-dialog';
import { MarkdownRenderer } from '@/components/shared/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { isExternalUrl, sanitizeReturnPath } from '@/lib/string';
import { usersService } from '@/services/users.service';
import type { AuthUser } from '@/types/auth';

export function AdminOrganizerDetailClient({
  userId,
  returnTo,
}: {
  userId: number;
  returnTo?: string;
}) {
  const router = useRouter();
  const backHref = sanitizeReturnPath(returnTo, '/admin/organizers');
  const backLabel = backHref.startsWith('/admin/events/')
    ? 'Quay lại chi tiết sự kiện'
    : 'Quay lại danh sách';
  const isValidId = Number.isInteger(userId) && userId > 0;
  const [user, setUser] = React.useState<AuthUser | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã nhà tổ chức không hợp lệ',
  );
  const [refreshTick, setRefreshTick] = React.useState(0);
  const [approvalAction, setApprovalAction] =
    React.useState<ApprovalActionState | null>(null);
  const [statusTarget, setStatusTarget] = React.useState<AuthUser | null>(null);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await usersService.getUserById(userId);
        if (!ignore) {
          setUser(data);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải chi tiết nhà tổ chức';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadDetail();

    return () => {
      ignore = true;
    };
  }, [userId, isValidId, refreshTick]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-6">
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-44 w-full rounded-xl" />
            <Skeleton className="h-36 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="mx-auto w-full max-w-lg rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm font-medium text-destructive">
          {error || 'Không tìm thấy nhà tổ chức'}
        </p>
        <Link
          href={backHref}
          className={buttonVariants({
            variant: 'outline',
            size: 'sm',
            className: 'mt-4',
          })}
        >
          <ArrowLeft className="size-4" />
          {backLabel}
        </Link>
      </div>
    );
  }

  const isActive = user.isActive ?? true;
  const bio = user.organizationBio?.trim();
  const orgStatus = user.organizerStatus;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="space-y-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={backHref}
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground hover:text-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            {backLabel}
          </Link>

          {orgStatus === 'PENDING' || orgStatus === 'APPROVED' ? (
            <div className="flex flex-wrap items-center gap-2">
              {orgStatus === 'PENDING' ? (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    onClick={() => setApprovalAction({ user, approved: false })}
                  >
                    <X className="size-4" />
                    Từ chối
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setApprovalAction({ user, approved: true })}
                  >
                    <Check className="size-4" />
                    Phê duyệt
                  </Button>
                </>
              ) : null}

              {orgStatus === 'APPROVED' ? (
                <Button
                  type="button"
                  size="sm"
                  variant={isActive ? 'destructive' : 'default'}
                  onClick={() => setStatusTarget(user)}
                >
                  {isActive ? (
                    <>
                      <Lock className="size-4" />
                      Khóa tài khoản
                    </>
                  ) : (
                    <>
                      <LockOpen className="size-4" />
                      Mở khóa tài khoản
                    </>
                  )}
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {user.organizationName || user.fullName}
            </h1>
            <Badge variant="secondary" className="font-mono text-xs">
              #{user.id}
            </Badge>
          </div>
          <div>
            {orgStatus === 'PENDING' ? (
              <PendingStatusBadge />
            ) : orgStatus === 'REJECTED' ? (
              <RejectedStatusBadge />
            ) : (
              <UserStatusBadge isActive={isActive} />
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Hồ sơ Nhà tổ chức</CardTitle>
              {bio && isExternalUrl(bio) ? (
                <CardAction>
                  <a
                    href={bio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Mở liên kết
                    <ExternalLink className="size-3 shrink-0" />
                  </a>
                </CardAction>
              ) : null}
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-2.5">
                <Building2 className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Tên tổ chức</p>
                  <p className="font-medium">
                    {user.organizationName || 'Chưa cập nhật'}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Globe className="size-3.5" />
                  Giới thiệu / Fanpage
                </p>
                <div className="max-h-80 overflow-y-auto rounded-lg border border-border bg-muted/30 p-3.5">
                  <MarkdownRenderer content={bio} fallback="Chưa cập nhật" />
                </div>
              </div>
            </CardContent>
          </Card>

          {orgStatus === 'REJECTED' ? (
            <Card className="border-rose-200 bg-rose-50/40">
              <CardHeader className="border-b border-rose-200/70">
                <CardTitle className="flex items-center gap-2 text-rose-800">
                  <MessageSquareX className="size-4" />
                  Lý do từ chối
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-rose-900">
                  {user.organizerRejectionReason?.trim() || 'Không có lý do'}
                </p>
              </CardContent>
            </Card>
          ) : null}
        </div>

        <div className="space-y-4 lg:sticky lg:top-6">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Người đại diện &amp; Liên hệ</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    Người đại diện
                  </p>
                  <p className="font-medium">{user.fullName}</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Email</p>
                  <a
                    href={`mailto:${user.email}`}
                    className="block truncate font-medium text-primary underline-offset-4 hover:underline"
                    title={user.email}
                  >
                    {user.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">SĐT liên hệ</p>
                  {user.phone ? (
                    <a
                      href={`tel:${user.phone}`}
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {user.phone}
                    </a>
                  ) : (
                    <p className="text-muted-foreground">Chưa cập nhật</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Trạng thái &amp; Hệ thống</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground">
                  {orgStatus === 'APPROVED' ? 'Hoạt động' : 'Trạng thái hồ sơ'}
                </span>
                {orgStatus === 'PENDING' ? (
                  <PendingStatusBadge />
                ) : orgStatus === 'REJECTED' ? (
                  <RejectedStatusBadge />
                ) : (
                  <UserStatusBadge isActive={isActive} />
                )}
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <CalendarDays className="size-3.5" />
                  Ngày tạo tài khoản
                </span>
                <span className="font-medium text-foreground">
                  {formatDateTime(user.createdAt)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <OrganizerApprovalDialog
        action={approvalAction}
        onClose={() => setApprovalAction(null)}
        onSuccess={() => router.push(backHref)}
      />

      <UserStatusDialog
        user={statusTarget}
        onClose={() => setStatusTarget(null)}
        onSuccess={() => setRefreshTick((tick) => tick + 1)}
      />
    </div>
  );
}
