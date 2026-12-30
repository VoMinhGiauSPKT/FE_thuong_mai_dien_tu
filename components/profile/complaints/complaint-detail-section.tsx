'use client';

import { AlertTriangle, Loader2, Pencil, Trash2 } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { ComplaintFormPanel } from '@/components/profile/complaints/complaint-form-panel';
import {
  ComplaintImageBox,
  ComplaintRepliesSection,
  ComplaintStatusBadge,
  ComplaintTierBadges,
} from '@/components/shared/complaint-shared';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SessionExpiredError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { complaintsService } from '@/services/complaints.service';
import type {
  CustomerComplaint,
  CustomerComplaintEventItem,
} from '@/types/complaint';

const LOCKED_COMPLAINT_MESSAGE =
  'Khiếu nại đã được Quản trị viên tiếp nhận hoặc đã xử lý nên không thể chỉnh sửa hoặc xóa.';

export function ComplaintDetailSection({
  item,
  complaint,
  onRefresh,
}: {
  item: CustomerComplaintEventItem;
  complaint: CustomerComplaint | null;
  onRefresh: () => void;
}) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);

  async function handleConfirmDelete() {
    if (!complaint) return;

    setDeleting(true);
    try {
      const res = await complaintsService.deleteMyComplaint(complaint.id);
      toast.success(res.message);
      setConfirmDelete(false);
      setIsEditing(false);
      onRefresh();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể xóa khiếu nại',
      );
    } finally {
      setDeleting(false);
    }
  }

  if (!complaint && item.canSubmitComplaint === false) {
    return (
      <Card>
        <CardHeader className="border-b border-border/60">
          <CardTitle className="text-base">
            Đã đóng tiếp nhận khiếu nại
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <p className="text-sm text-muted-foreground">
            {item.complaintBlockReason ??
              'Sự kiện đã hết thời hạn gửi khiếu nại hoặc đã hoàn tất giải ngân.'}
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!complaint || isEditing) {
    return (
      <ComplaintFormPanel
        key={`${item.eventId}-${complaint?.id ?? 'new'}-${complaint?.updatedAt ?? 'none'}-${isEditing ? 'edit' : 'create'}`}
        item={item}
        existingComplaint={complaint}
        isEditing={isEditing}
        onCancelEdit={() => setIsEditing(false)}
        onSaved={() => {
          setIsEditing(false);
          onRefresh();
        }}
      />
    );
  }

  return (
    <div className="space-y-4">
      {complaint.isLocked ? (
        <Alert
          variant="destructive"
          className="border-destructive/30 bg-destructive/5"
        >
          <AlertTriangle className="size-4" />
          <AlertDescription className="text-xs font-medium">
            {LOCKED_COMPLAINT_MESSAGE}
          </AlertDescription>
        </Alert>
      ) : null}

      <Card size="sm">
        <CardHeader className="border-b border-border/60">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-base">{complaint.title}</CardTitle>
                <ComplaintStatusBadge
                  status={complaint.status}
                  pendingLabel="Đã gửi"
                />
              </div>
              <p className="text-xs text-muted-foreground">
                Gửi lúc {formatDateTime(complaint.createdAt)}
                {complaint.updatedAt !== complaint.createdAt
                  ? ` · Cập nhật ${formatDateTime(complaint.updatedAt)}`
                  : ''}
              </p>
            </div>

            {complaint.canEdit || complaint.canDelete ? (
              <div className="flex flex-wrap items-center gap-2">
                {confirmDelete ? (
                  <>
                    <span className="text-xs font-medium text-destructive">
                      Xác nhận xóa khiếu nại này?
                    </span>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={deleting}
                      onClick={handleConfirmDelete}
                    >
                      {deleting ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : null}
                      Xác nhận xóa
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={deleting}
                      onClick={() => setConfirmDelete(false)}
                    >
                      Hủy
                    </Button>
                  </>
                ) : (
                  <>
                    {complaint.canEdit ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditing(true)}
                      >
                        <Pencil className="size-4" />
                        Chỉnh sửa
                      </Button>
                    ) : null}
                    {complaint.canDelete ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => setConfirmDelete(true)}
                      >
                        <Trash2 className="size-4" />
                        Xóa
                      </Button>
                    ) : null}
                  </>
                )}
              </div>
            ) : null}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <ComplaintTierBadges attendedTiers={complaint.attendedTiers} />

          <div className="space-y-1.5">
            <p className="text-xs font-medium text-muted-foreground">
              Nội dung khiếu nại
            </p>
            <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
              {complaint.content}
            </p>
          </div>

          {complaint.imageUrl ? (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Ảnh minh chứng
              </p>
              <ComplaintImageBox imageUrl={complaint.imageUrl} />
            </div>
          ) : null}

          <ComplaintRepliesSection
            status={complaint.status}
            adminReply={complaint.adminReply}
            adminRepliedAt={complaint.adminRepliedAt}
            showPendingPlaceholder
            isInProgress={complaint.status === 'PROCESSING'}
          />
        </CardContent>
      </Card>
    </div>
  );
}
