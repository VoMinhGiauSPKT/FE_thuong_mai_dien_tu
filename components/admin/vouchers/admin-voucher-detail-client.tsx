'use client';

import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { VoucherReasonDialog } from '@/components/admin/vouchers/voucher-reason-dialog';
import { VoucherCodesTable } from '@/components/shared/voucher-codes-table';
import { VoucherDetailOverview } from '@/components/shared/voucher-detail-overview';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { vouchersService } from '@/services/vouchers.service';
import type { Voucher } from '@/types/voucher';

export function AdminVoucherDetailClient({
  voucherId,
}: {
  voucherId: number;
}) {
  const isValidId = Number.isInteger(voucherId) && voucherId > 0;
  const [voucher, setVoucher] = React.useState<Voucher | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [acting, setActing] = React.useState(false);
  const [reasonMode, setReasonMode] = React.useState<'reject' | 'lock' | null>(
    null,
  );

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      try {
        const data = await vouchersService.getAdminVoucherById(voucherId);
        if (!ignore) setVoucher(data);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải chi tiết voucher',
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadDetail();
    return () => {
      ignore = true;
    };
  }, [voucherId, isValidId]);

  async function handleApprove() {
    if (!voucher || acting) return;
    setActing(true);
    try {
      const res = await vouchersService.approveVoucherByAdmin(voucher.id);
      toast.success(res.message);
      setVoucher(res.voucher);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể phê duyệt voucher',
      );
    } finally {
      setActing(false);
    }
  }

  async function handleUnlock() {
    if (!voucher || acting) return;
    setActing(true);
    try {
      const res = await vouchersService.unlockVoucherByAdmin(voucher.id);
      toast.success(res.message);
      setVoucher(res.voucher);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể mở khóa voucher',
      );
    } finally {
      setActing(false);
    }
  }

  async function handleConfirmReason(reason: string) {
    if (!voucher || !reasonMode || acting) return;
    setActing(true);
    try {
      const res =
        reasonMode === 'reject'
          ? await vouchersService.rejectVoucherByAdmin(voucher.id, reason)
          : await vouchersService.lockVoucherByAdmin(voucher.id, reason);
      toast.success(res.message);
      setVoucher(res.voucher);
      setReasonMode(null);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Thao tác thất bại');
    } finally {
      setActing(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-5">
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-64 w-full rounded-xl lg:col-span-2" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!voucher) {
    return (
      <div className="mx-auto w-full max-w-md rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm text-muted-foreground">Không tìm thấy voucher.</p>
        <Link
          href="/admin/vouchers"
          className={buttonVariants({
            variant: 'outline',
            size: 'sm',
            className: 'mt-4',
          })}
        >
          <ArrowLeft className="size-4" />
          Quay lại
        </Link>
      </div>
    );
  }

  const isPending = voucher.status === 'PENDING_APPROVAL';
  const isActive = voucher.status === 'ACTIVE';
  const canUnlock =
    voucher.status === 'PAUSED' || voucher.status === 'LOCKED_BY_ADMIN';

  return (
    <>
      <VoucherDetailOverview
        voucher={voucher}
        backHref="/admin/vouchers"
        codesSection={<VoucherCodesTable mode="admin" voucherId={voucher.id} />}
        headerActions={
          <>
            {voucher.issuerType === 'PLATFORM' ? (
              <Link
                href={`/admin/vouchers/${voucher.id}/edit`}
                className={buttonVariants({ variant: 'outline', size: 'sm' })}
              >
                Chỉnh sửa
              </Link>
            ) : null}

            {isPending ? (
              <>
                <Button
                  type="button"
                  size="sm"
                  disabled={acting}
                  onClick={() => void handleApprove()}
                >
                  {acting ? <Loader2 className="size-4 animate-spin" /> : null}
                  Phê duyệt
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={acting}
                  onClick={() => setReasonMode('reject')}
                >
                  Từ chối
                </Button>
              </>
            ) : null}

            {isActive ? (
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={acting}
                onClick={() => setReasonMode('lock')}
              >
                {voucher.issuerType === 'ORGANIZER' ? 'Tạm khóa' : 'Tạm dừng'}
              </Button>
            ) : null}

            {canUnlock ? (
              <Button
                type="button"
                size="sm"
                disabled={acting}
                onClick={() => void handleUnlock()}
              >
                {acting ? <Loader2 className="size-4 animate-spin" /> : null}
                Mở lại
              </Button>
            ) : null}
          </>
        }
      />

      <VoucherReasonDialog
        open={Boolean(reasonMode)}
        onOpenChange={(open) => {
          if (!open) setReasonMode(null);
        }}
        title={
          reasonMode === 'reject'
            ? `Từ chối voucher ${voucher.code}`
            : `Khóa voucher ${voucher.code}`
        }
        description={
          reasonMode === 'reject'
            ? 'Nhập lý do từ chối gửi cho nhà tổ chức.'
            : 'Voucher sẽ dừng áp dụng ngay lập tức.'
        }
        confirmLabel={
          reasonMode === 'reject' ? 'Xác nhận từ chối' : 'Xác nhận khóa'
        }
        submitting={acting}
        onConfirm={handleConfirmReason}
      />
    </>
  );
}
