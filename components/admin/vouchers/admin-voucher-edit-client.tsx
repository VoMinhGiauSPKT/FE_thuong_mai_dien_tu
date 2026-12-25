'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import {
  VoucherForm,
  type SimpleEventOption,
} from '@/components/shared/voucher-form';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { categoriesService } from '@/services/categories.service';
import { eventsService } from '@/services/events.service';
import { vouchersService } from '@/services/vouchers.service';
import type { Category } from '@/types/category';
import type { Voucher } from '@/types/voucher';

export function AdminVoucherEditClient({ voucherId }: { voucherId: number }) {
  const isValidId = Number.isInteger(voucherId) && voucherId > 0;
  const [voucher, setVoucher] = React.useState<Voucher | null>(null);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [events, setEvents] = React.useState<SimpleEventOption[]>([]);
  const [loading, setLoading] = React.useState(isValidId);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadData() {
      setLoading(true);
      try {
        const [v, cats, evRes] = await Promise.all([
          vouchersService.getAdminVoucherById(voucherId),
          categoriesService.getPublicCategories(),
          eventsService.getAdminEvents({ page: 1, perPage: 100 }),
        ]);
        if (!ignore) {
          setVoucher(v);
          setCategories(cats);
          setEvents(evRes.data.map((ev) => ({ id: ev.id, title: ev.title })));
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error ? err.message : 'Không thể tải thông tin voucher',
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadData();
    return () => {
      ignore = true;
    };
  }, [voucherId, isValidId]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-5">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  if (!voucher || voucher.issuerType !== 'PLATFORM') {
    return (
      <div className="mx-auto w-full max-w-md rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm text-muted-foreground">
          Chỉ có thể chỉnh sửa voucher sàn.
        </p>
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

  return (
    <VoucherForm
      mode="PLATFORM"
      editingVoucher={voucher}
      backHref={`/admin/vouchers/${voucher.id}`}
      platformEvents={events}
      categories={categories}
    />
  );
}
