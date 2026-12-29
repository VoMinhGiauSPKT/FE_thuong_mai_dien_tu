'use client';

import {
  ArrowLeft,
  Clock3,
  MessageSquareWarning,
  RefreshCw,
  RotateCcw,
  Tag,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { AdminHandleComplaintForm } from '@/components/admin/complaints/admin-complaint-action-panel';
import { AdminComplaintPartiesCards } from '@/components/admin/complaints/admin-complaint-parties-cards';
import {
  ComplaintImageBox,
  ComplaintRepliesSection,
  ComplaintStatusBadge,
  ComplaintTierBadges,
} from '@/components/shared/complaint-shared';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { complaintsService } from '@/services/complaints.service';
import { useAdminComplaintsStore } from '@/stores/admin-complaints.store';
import type {
  AdminComplaint,
  AdminComplaintHandleMode,
} from '@/types/complaint';

export function AdminComplaintDetailClient({
  complaintId,
  mode,
}: {
  complaintId: number;
  mode: AdminComplaintHandleMode;
}) {
  const isValidId = Number.isInteger(complaintId) && complaintId > 0;
  const setActiveComplaintLabel = useAdminComplaintsStore(
    (state) => state.setActiveComplaintLabel,
  );

  const [complaint, setComplaint] = React.useState<AdminComplaint | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã khiếu nại không hợp lệ',
  );
  const [reloadTick, setReloadTick] = React.useState(0);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await complaintsService.getAdminComplaintById(complaintId);
        if (!ignore) {
          setComplaint(data);
          setActiveComplaintLabel(`#${data.id} · ${data.title}`);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải chi tiết khiếu nại';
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
      setActiveComplaintLabel(null);
    };
  }, [complaintId, isValidId, reloadTick, setActiveComplaintLabel]);

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-9 w-48" />
        <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(27.5rem,5fr)]">
          <div className="min-w-0 space-y-4">
            <Skeleton className="h-64 w-full rounded-xl" />
            <div className="grid gap-4 md:grid-cols-2">
              <Skeleton className="h-44 w-full rounded-xl" />
              <Skeleton className="h-44 w-full rounded-xl" />
            </div>
          </div>
          <div className="min-w-0">
            <Skeleton className="h-80 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="space-y-4">
        <Link
          href="/admin/complaints"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <ArrowLeft className="size-4" />
          Danh sách khiếu nại
        </Link>

        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
            <p className="text-sm font-medium text-destructive">
              {error ?? 'Không tìm thấy khiếu nại'}
            </p>
            {isValidId ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setReloadTick((prev) => prev + 1)}
              >
                <RotateCcw className="size-4" />
                Thử lại
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </div>
    );
  }

  const event = complaint.event;

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/admin/complaints"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <ArrowLeft className="size-4" />
            Danh sách khiếu nại
          </Link>

          <span className="font-mono text-sm font-medium text-muted-foreground">
            #{complaint.id}
          </span>
          <ComplaintStatusBadge status={complaint.status} />
        </div>

        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock3 className="size-3.5" />
            Gửi lúc {formatDateTime(complaint.createdAt)}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setReloadTick((prev) => prev + 1)}
          >
            <RefreshCw className="size-4" />
            Làm mới
          </Button>
        </div>
      </div>

      <div className="grid items-stretch gap-6 xl:grid-cols-[minmax(0,7fr)_minmax(27.5rem,5fr)]">
        <div className="min-w-0 space-y-5">
          <Card>
            <CardHeader className="border-b border-border/60 pb-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  {event?.category ? (
                    <Badge variant="outline">
                      <Tag className="size-3" />
                      {event.category.name}
                    </Badge>
                  ) : null}
                  <ComplaintTierBadges
                    attendedTiers={complaint.attendedTiers}
                  />
                </div>
                <CardTitle className="flex items-start gap-2 text-lg leading-snug">
                  <MessageSquareWarning className="mt-1 size-5 shrink-0 text-primary" />
                  <span>{complaint.title}</span>
                </CardTitle>
              </div>
            </CardHeader>

            <CardContent className="space-y-5 pt-5">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-muted-foreground">
                  Nội dung khiếu nại từ khách hàng
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-foreground">
                  {complaint.content}
                </p>
              </div>

              {complaint.imageUrl ? (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-muted-foreground">
                    Ảnh minh chứng đính kèm
                  </p>
                  <ComplaintImageBox imageUrl={complaint.imageUrl} />
                </div>
              ) : null}

              <ComplaintRepliesSection
                status={complaint.status}
                adminReply={complaint.adminReply}
                adminRepliedAt={complaint.adminRepliedAt}
                showPendingPlaceholder
              />
            </CardContent>
          </Card>

          <AdminComplaintPartiesCards complaint={complaint} />
        </div>

        <div className="min-w-0">
          <AdminHandleComplaintForm
            key={`${complaint.id}-${complaint.status}-${complaint.updatedAt}-${mode}`}
            complaint={complaint}
            mode={mode}
            onUpdated={(next) => {
              setComplaint(next);
              setActiveComplaintLabel(`#${next.id} · ${next.title}`);
            }}
          />
        </div>
      </div>
    </div>
  );
}
