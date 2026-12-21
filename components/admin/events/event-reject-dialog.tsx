'use client';

import { Loader2, X } from 'lucide-react';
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
import { eventsService } from '@/services/events.service';
import type { EventItem } from '@/types/event';

interface EventRejectDialogProps {
  event: EventItem | null;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
}

function EventRejectFormContent({
  event,
  submitting,
  setSubmitting,
  onClose,
  onSuccess,
}: {
  event: EventItem;
  submitting: boolean;
  setSubmitting: (value: boolean) => void;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
}) {
  const [rejectionReason, setRejectionReason] = React.useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const trimmed = rejectionReason.trim();
    if (!trimmed) {
      toast.error('Vui lòng nhập lý do từ chối sự kiện');
      return;
    }

    setSubmitting(true);
    try {
      const res = await eventsService.rejectEvent(event.id, {
        rejectionReason: trimmed,
      });
      toast.success(res.message);
      onClose();
      await onSuccess();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể từ chối sự kiện',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <DialogHeader>
        <DialogTitle>Từ chối sự kiện</DialogTitle>
        <DialogDescription>
          Nhập lý do từ chối cho sự kiện{' '}
          <span className="font-medium text-foreground">{event.title}</span> để
          Nhà tổ chức chỉnh sửa và gửi duyệt lại.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2">
        <Label htmlFor="event-rejection-reason">
          Lý do từ chối <span className="text-destructive">*</span>
        </Label>
        <Textarea
          id="event-rejection-reason"
          rows={4}
          value={rejectionReason}
          onChange={(e) => setRejectionReason(e.target.value)}
          placeholder="Ví dụ: Ảnh banner mờ, thiếu địa chỉ hoặc vị trí bản đồ chưa chính xác..."
          disabled={submitting}
        />
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={submitting}
          onClick={onClose}
        >
          Hủy
        </Button>
        <Button type="submit" variant="destructive" disabled={submitting}>
          {submitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <X className="size-4" />
          )}
          Xác nhận từ chối
        </Button>
      </DialogFooter>
    </form>
  );
}

export function EventRejectDialog({
  event,
  onClose,
  onSuccess,
}: EventRejectDialogProps) {
  const [submitting, setSubmitting] = React.useState(false);

  return (
    <Dialog
      open={event !== null}
      onOpenChange={(open) => {
        if (!open && !submitting) {
          onClose();
        }
      }}
    >
      <DialogContent showCloseButton={!submitting} className="sm:max-w-md">
        {event ? (
          <EventRejectFormContent
            key={event.id}
            event={event}
            submitting={submitting}
            setSubmitting={setSubmitting}
            onClose={onClose}
            onSuccess={onSuccess}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
