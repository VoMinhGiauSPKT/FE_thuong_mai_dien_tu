'use client';

import { CheckCircle2, Loader2, Lock, LockOpen, XCircle } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { SessionExpiredError } from '@/lib/api';
import { usersService } from '@/services/users.service';
import type { AuthUser } from '@/types/auth';

export function UserStatusBadge({ isActive }: { isActive: boolean }) {
  return isActive ? (
    <Badge
      variant="outline"
      className="border-emerald-200 bg-emerald-50 text-emerald-700"
    >
      <CheckCircle2 className="size-3" />
      Hoạt động
    </Badge>
  ) : (
    <Badge variant="destructive">
      <XCircle className="size-3" />
      Đã khóa
    </Badge>
  );
}

interface UserStatusDialogProps {
  user: AuthUser | null;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
  onConfirmStatus?: (
    userId: number,
    isActive: boolean,
  ) => Promise<{ message: string; user: AuthUser }>;
}

export function UserStatusDialog({
  user,
  onClose,
  onSuccess,
  onConfirmStatus,
}: UserStatusDialogProps) {
  const [updating, setUpdating] = React.useState(false);

  const targetWillLock = (user?.isActive ?? true) === true;

  async function handleConfirm() {
    if (!user) return;

    setUpdating(true);
    try {
      const response = onConfirmStatus
        ? await onConfirmStatus(user.id, !targetWillLock)
        : await usersService.updateUserStatus(user.id, {
            isActive: !targetWillLock,
          });
      toast.success(response.message);
      onClose();
      await onSuccess();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể cập nhật trạng thái tài khoản',
      );
    } finally {
      setUpdating(false);
    }
  }

  return (
    <Dialog
      open={user !== null}
      onOpenChange={(open) => {
        if (!open && !updating) {
          onClose();
        }
      }}
    >
      <DialogContent showCloseButton={!updating}>
        <DialogHeader>
          <DialogTitle>
            {targetWillLock
              ? 'Xác nhận khóa tài khoản'
              : 'Xác nhận mở khóa tài khoản'}
          </DialogTitle>
          <DialogDescription>
            {targetWillLock ? (
              <>
                Bạn có chắc muốn khóa tài khoản{' '}
                <span className="font-medium text-foreground">
                  {user?.fullName}
                </span>{' '}
                ({user?.email})? Người dùng này sẽ bị đăng xuất ngay và không
                thể đăng nhập lại cho đến khi được mở khóa.
              </>
            ) : (
              <>
                Bạn có chắc muốn mở khóa tài khoản{' '}
                <span className="font-medium text-foreground">
                  {user?.fullName}
                </span>{' '}
                ({user?.email}) để người dùng có thể đăng nhập trở lại?
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={updating}
            onClick={onClose}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant={targetWillLock ? 'destructive' : 'default'}
            disabled={updating}
            onClick={() => void handleConfirm()}
          >
            {updating ? (
              <Loader2 className="size-4 animate-spin" />
            ) : targetWillLock ? (
              <Lock className="size-4" />
            ) : (
              <LockOpen className="size-4" />
            )}
            {targetWillLock ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
