'use client';

import { Check, Loader2, X } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { SessionExpiredError } from '@/lib/api';
import { usersService } from '@/services/users.service';
import type { AuthUser } from '@/types/auth';

export interface ApprovalActionState {
  user: AuthUser;
  approved: boolean;
}

export function OrganizerApprovalDialog({
  action,
  onClose,
  onSuccess,
}: {
  action: ApprovalActionState | null;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
}) {
  const [rejectionReason, setRejectionReason] = React.useState('');
  const [reasonError, setReasonError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const isApprove = action?.approved ?? true;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!action) return;

    const trimmedReason = rejectionReason.trim();
    if (!action.approved && !trimmedReason) {
      setReasonError('Vui lòng nhập lý do từ chối');
      return;
    }

    setSubmitting(true);
    try {
      const response = await usersService.approveOrganizer(action.user.id, {
        approved: action.approved,
        ...(action.approved ? {} : { rejectionReason: trimmedReason }),
      });
      toast.success(response.message);
      onClose();
      await onSuccess();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể xử lý hồ sơ nhà tổ chức',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={action !== null}
      onOpenChange={(open) => {
        if (!open && !submitting) {
          onClose();
        }
      }}
    >
      <DialogContent showCloseButton={!submitting}>
        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {isApprove
                ? 'Xác nhận phê duyệt Nhà tổ chức'
                : 'Từ chối hồ sơ Nhà tổ chức'}
            </DialogTitle>
            <DialogDescription>
              {isApprove ? (
                <>
                  Bạn có chắc muốn phê duyệt tổ chức{' '}
                  <span className="font-medium text-foreground">
                    {action?.user.organizationName || action?.user.fullName}
                  </span>{' '}
                  ({action?.user.email}) trở thành Nhà tổ chức?
                </>
              ) : (
                <>
                  Nhập lý do từ chối hồ sơ của{' '}
                  <span className="font-medium text-foreground">
                    {action?.user.organizationName || action?.user.fullName}
                  </span>{' '}
                  ({action?.user.email}). Người dùng sẽ xem được lý do này để
                  chỉnh sửa và gửi lại yêu cầu.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {!isApprove ? (
            <div className="space-y-2">
              <Label htmlFor="organizer-rejection-reason">
                Lý do từ chối <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="organizer-rejection-reason"
                rows={3}
                disabled={submitting}
                value={rejectionReason}
                aria-invalid={Boolean(reasonError)}
                placeholder="Ví dụ: Link Fanpage chưa hợp lệ hoặc thiếu thông tin liên hệ xác minh..."
                onChange={(event) => {
                  setRejectionReason(event.target.value);
                  if (reasonError && event.target.value.trim()) {
                    setReasonError(null);
                  }
                }}
              />
              {reasonError ? (
                <p className="text-xs text-destructive">{reasonError}</p>
              ) : null}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={onClose}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant={isApprove ? 'default' : 'destructive'}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : isApprove ? (
                <Check className="size-4" />
              ) : (
                <X className="size-4" />
              )}
              {isApprove ? 'Phê duyệt' : 'Xác nhận từ chối'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
