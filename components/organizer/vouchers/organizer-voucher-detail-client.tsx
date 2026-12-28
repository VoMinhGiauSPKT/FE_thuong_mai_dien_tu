'use client';

import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { VoucherCodesTable } from '@/components/shared/voucher-codes-table';
import { VoucherDetailOverview } from '@/components/shared/voucher-detail-overview';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { vouchersService } from '@/services/vouchers.service';
import type { Voucher } from '@/types/voucher';

export function OrganizerVoucherDetailClient({
  voucherId,
}: {
  voucherId: number;
}) {
  const isValidId = Number.isInteger(voucherId) && voucherId > 0;
  const [voucher, setVoucher] = React.useState<Voucher | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [toggling, setToggling] = React.useState(false);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      try {
        const data = await vouchersService.getOrganizerVoucherById(voucherId);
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

  async function handleToggle() {
    if (!voucher || toggling) return;
    setToggling(true);
    try {
      const res = await vouchersService.toggleOrganizerVoucherStatus(voucher.id);
      toast.success(res.message);
      setVoucher(res.voucher);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể thay đổi trạng thái voucher',
      );
    } finally {
      setToggling(false);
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
          href="/organizer/vouchers"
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

  const canEdit = voucher.status !== 'LOCKED_BY_ADMIN';
  const canToggle = voucher.status === 'ACTIVE' || voucher.status === 'PAUSED';

  return (
    <VoucherDetailOverview
      voucher={voucher}
      backHref="/organizer/vouchers"
      codesSection={
        <VoucherCodesTable mode="organizer" voucherId={voucher.id} />
      }
      headerActions={
        <>
          {canToggle ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={toggling}
              onClick={() => void handleToggle()}
            >
              {toggling ? <Loader2 className="size-4 animate-spin" /> : null}
              {voucher.status === 'ACTIVE' ? 'Tạm dừng' : 'Mở lại'}
            </Button>
          ) : null}
          {canEdit ? (
            <Link
              href={`/organizer/vouchers/${voucher.id}/edit`}
              className={buttonVariants({ size: 'sm' })}
            >
              Chỉnh sửa
            </Link>
          ) : null}
        </>
      }
    />
  );
}
