'use client';

import {
  Building2,
  CalendarDays,
  Check,
  ExternalLink,
  Globe,
  Hash,
  Loader2,
  Lock,
  LockOpen,
  Mail,
  MessageSquareX,
  Phone,
  User,
  X,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import {
  type OrganizerTabStatus,
  PendingStatusBadge,
  RejectedStatusBadge,
} from '@/components/admin/organizers/organizer-status-badges';
import { UserStatusBadge } from '@/components/shared/user-status-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { SessionExpiredError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { isExternalUrl } from '@/lib/string';
import { usersService } from '@/services/users.service';
import type { AuthUser } from '@/types/auth';

interface OrganizerDetailDialogProps {
  user: AuthUser | null;
  mode: OrganizerTabStatus;
  onClose: () => void;
  onToggleStatus: (target: AuthUser) => void;
  onApprovalAction: (target: AuthUser, approved: boolean) => void;
}

export function OrganizerDetailDialog({
  user,
  mode,
  onClose,
  onToggleStatus,
  onApprovalAction,
}: OrganizerDetailDialogProps) {
  const [loadedState, setLoadedState] = React.useState<{
    id: number;
    user: AuthUser;
  } | null>(null);
  const [settledId, setSettledId] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!user) return;

    let ignore = false;

    async function loadDetail(userId: number) {
      try {
        const data = await usersService.getUserById(userId);
        if (!ignore) {
          setLoadedState({ id: userId, user: data });
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải chi tiết nhà tổ chức',
        );
      } finally {
        if (!ignore) {
          setSettledId(userId);
        }
      }
    }

    void loadDetail(user.id);

    return () => {
      ignore = true;
    };
  }, [user]);

  const detail =
    user && loadedState?.id === user.id ? loadedState.user : user;
  const loading = user !== null && settledId !== user.id;
  const isActive = detail?.isActive ?? true;
  const bio = detail?.organizationBio?.trim();

  return (
    <Dialog
      open={user !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Chi tiết Nhà tổ chức
            {loading ? (
              <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
            ) : null}
          </DialogTitle>
          <DialogDescription>
            {mode === 'PENDING'
              ? 'Kiểm tra đầy đủ thông tin hồ sơ trước khi phê duyệt hoặc từ chối.'
              : 'Thông tin đầy đủ hồ sơ đối tác và trạng thái hoạt động.'}
          </DialogDescription>
        </DialogHeader>

        {detail ? (
          <div className="grid gap-4 py-1 text-sm sm:grid-cols-2">
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Hash className="size-3.5" />
                Mã số
              </p>
              <p className="font-mono font-medium">#{detail.id}</p>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <User className="size-3.5" />
                Người đại diện
              </p>
              <p className="font-medium">{detail.fullName}</p>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Mail className="size-3.5" />
                Email
              </p>
              <a
                href={`mailto:${detail.email}`}
                className="block truncate font-medium text-primary underline-offset-4 hover:underline"
                title={detail.email}
              >
                {detail.email}
              </a>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Phone className="size-3.5" />
                SĐT liên hệ
              </p>
              {detail.phone ? (
                <a
                  href={`tel:${detail.phone}`}
                  className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
                >
                  {detail.phone}
                </a>
              ) : (
                <p className="text-muted-foreground">Chưa cập nhật</p>
              )}
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Building2 className="size-3.5" />
                Tên tổ chức
              </p>
              <p className="font-medium">
                {detail.organizationName || 'Chưa cập nhật'}
              </p>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays className="size-3.5" />
                Ngày tạo tài khoản
              </p>
              <p className="font-medium">{formatDateTime(detail.createdAt)}</p>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Globe className="size-3.5" />
                  Giới thiệu / Fanpage
                </p>
                {bio && isExternalUrl(bio) ? (
                  <a
                    href={bio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Mở liên kết
                    <ExternalLink className="size-3 shrink-0" />
                  </a>
                ) : null}
              </div>
              <Textarea
                readOnly
                value={bio || 'Chưa cập nhật'}
                rows={4}
                aria-label="Giới thiệu / Fanpage"
                className="[field-sizing:fixed] min-h-24 max-h-60 resize-y overflow-y-auto bg-muted/40"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <p className="text-xs text-muted-foreground">
                {mode === 'APPROVED' ? 'Hoạt động' : 'Trạng thái hồ sơ'}
              </p>
              <div>
                {mode === 'PENDING' ? (
                  <PendingStatusBadge />
                ) : mode === 'REJECTED' ? (
                  <RejectedStatusBadge />
                ) : (
                  <UserStatusBadge isActive={isActive} />
                )}
              </div>
            </div>

            {mode === 'REJECTED' ? (
              <div className="space-y-1.5 sm:col-span-2">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MessageSquareX className="size-3.5" />
                  Lý do từ chối
                </p>
                <Textarea
                  readOnly
                  value={detail.organizerRejectionReason?.trim() || 'Không có lý do'}
                  rows={3}
                  aria-label="Lý do từ chối"
                  className="[field-sizing:fixed] min-h-20 max-h-48 resize-y overflow-y-auto bg-muted/40"
                />
              </div>
            ) : null}
          </div>
        ) : null}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Đóng
          </Button>
          {detail && mode === 'PENDING' ? (
            <>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  onClose();
                  onApprovalAction(detail, false);
                }}
              >
                <X className="size-4" />
                Từ chối
              </Button>
              <Button
                type="button"
                onClick={() => {
                  onClose();
                  onApprovalAction(detail, true);
                }}
              >
                <Check className="size-4" />
                Phê duyệt
              </Button>
            </>
          ) : null}
          {detail && mode === 'APPROVED' ? (
            <Button
              type="button"
              variant={isActive ? 'destructive' : 'default'}
              onClick={() => {
                onClose();
                onToggleStatus(detail);
              }}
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
