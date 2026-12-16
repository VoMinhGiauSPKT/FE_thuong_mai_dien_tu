'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { RoleGuard } from '@/components/role-guard';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { SessionExpiredError } from '@/lib/api';
import { authService } from '@/services/auth.service';
import { usersService } from '@/services/users.service';
import { useAuthStore } from '@/stores/auth.store';

const MAX_ORGANIZATION_BIO_WORDS = 300;

function countWords(value: string): number {
  const trimmed = value.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function PartnerRequestContent() {
  const user = useAuthStore((state) => state.user);
  const setUser = useAuthStore((state) => state.setUser);

  const [fetching, setFetching] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [organizationName, setOrganizationName] = useState(
    user?.organizationName ?? '',
  );
  const [organizationBio, setOrganizationBio] = useState(
    user?.organizationBio ?? '',
  );

  useEffect(() => {
    let ignore = false;

    async function syncLatestStatus() {
      try {
        const fresh = await authService.getMe();
        if (ignore) return;
        setUser(fresh);
        setOrganizationName((prev) => prev || fresh.organizationName || '');
        setOrganizationBio((prev) => prev || fresh.organizationBio || '');
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải trạng thái đối tác',
        );
      } finally {
        if (!ignore) {
          setFetching(false);
        }
      }
    }

    void syncLatestStatus();

    return () => {
      ignore = true;
    };
  }, [setUser]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (countWords(organizationBio) > MAX_ORGANIZATION_BIO_WORDS) {
      toast.error(
        `Giới thiệu / Fanpage không được vượt quá ${MAX_ORGANIZATION_BIO_WORDS} từ`,
      );
      return;
    }

    setSubmitting(true);

    try {
      const res = await usersService.requestOrganizer({
        organizationName: organizationName.trim(),
        organizationBio: organizationBio.trim() || undefined,
      });
      setUser(res.user);
      toast.success(res.message);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Gửi yêu cầu đối tác thất bại',
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (fetching && !user) {
    return (
      <div className="space-y-4 rounded-xl border border-border bg-card p-6">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const status = user?.organizerStatus ?? 'NONE';

  if (status === 'PENDING') {
    return (
      <div className="max-w-2xl space-y-6 rounded-xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <Clock className="size-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold">
                Đơn đăng ký Nhà tổ chức đang chờ duyệt
              </h1>
              <p className="text-sm text-muted-foreground">
                Quản trị viên sẽ kiểm tra thông tin liên hệ và phê duyệt sớm
                nhất.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 rounded-lg bg-muted/40 p-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-muted-foreground">Đơn vị tổ chức</p>
            <p className="font-medium">{user?.organizationName}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Số điện thoại</p>
            <p className="font-medium">{user?.phone || 'Chưa cập nhật'}</p>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs text-muted-foreground">
              Mô tả / Fanpage / Website
            </p>
            <Textarea
              readOnly
              value={user?.organizationBio || 'Không có mô tả thêm'}
              rows={4}
              aria-label="Mô tả / Fanpage / Website"
              className="mt-1.5 [field-sizing:fixed] min-h-24 max-h-56 resize-y overflow-y-auto bg-background/60"
            />
          </div>
        </div>
      </div>
    );
  }

  if (status === 'APPROVED') {
    return (
      <div className="max-w-2xl rounded-xl border border-emerald-200 bg-emerald-50/70 p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
          <div className="space-y-3">
            <div className="space-y-1">
              <h1 className="font-semibold text-emerald-900">
                Tài khoản đã trở thành Nhà tổ chức
              </h1>
              <p className="text-sm text-emerald-800">
                Bạn vẫn có thể mua và quản lý vé như khách hàng bình thường,
                hoặc chuyển sang giao diện quản lý dành cho Nhà tổ chức bên dưới.
              </p>
            </div>
            <Link
              href="/organizer"
              className={buttonVariants({ className: 'gap-2' })}
            >
              Vào giao diện Nhà tổ chức
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6">
      {status === 'REJECTED' && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />
          <div className="space-y-1">
            <p className="font-semibold">
              Yêu cầu trở thành Nhà tổ chức lần trước đã bị từ chối
            </p>
            <p>
              Lý do:{' '}
              <span className="font-medium">
                {user?.organizerRejectionReason ||
                  'Thông tin xác minh chưa đầy đủ'}
              </span>
            </p>
            <p className="text-xs text-red-700">
              Bạn có thể cập nhật lại thông tin bên dưới và gửi yêu cầu xét duyệt
              lại.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-6 flex items-center gap-3">
          <div>
            <h1 className="text-lg font-semibold">
              Đăng ký trở thành đối tác
            </h1>
            <p className="text-sm text-muted-foreground">
              Cung cấp thông tin đơn vị tổ chức để xét duyệt
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="organizationName">
                Tên đơn vị tổ chức
              </FieldLabel>
              <Input
                id="organizationName"
                type="text"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="organizationBio">
                Mô tả về tổ chức kèm theo các trang thông tin, mạng xã hội của
                nhà tổ chức sự kiện
              </FieldLabel>
              <Textarea
                id="organizationBio"
                rows={4}
                value={organizationBio}
                aria-invalid={
                  countWords(organizationBio) > MAX_ORGANIZATION_BIO_WORDS
                }
                placeholder="Nhập giới thiệu về đơn vị tổ chức, đường dẫn Fanpage hoặc Website (tối đa 300 từ)..."
                onChange={(e) => setOrganizationBio(e.target.value)}
                className="[field-sizing:fixed] min-h-24 max-h-56 resize-y overflow-y-auto"
              />
              <FieldDescription
                className={
                  countWords(organizationBio) > MAX_ORGANIZATION_BIO_WORDS
                    ? 'text-destructive'
                    : undefined
                }
              >
                {countWords(organizationBio)}/{MAX_ORGANIZATION_BIO_WORDS} từ
              </FieldDescription>
            </Field>

            <Field>
              <Button type="submit" disabled={submitting} className="w-fit">
                {submitting
                  ? 'Đang gửi yêu cầu...'
                  : status === 'REJECTED'
                    ? 'Gửi lại yêu cầu xét duyệt'
                    : 'Gửi yêu cầu trở thành đối tác'}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </div>
    </div>
  );
}

export default function ProfilePartnerPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <PartnerRequestContent />
    </RoleGuard>
  );
}
