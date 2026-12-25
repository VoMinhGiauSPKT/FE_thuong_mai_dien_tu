'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Eye, Plus, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { getDataTableActionsColumn } from '@/components/data-table/data-table-actions-column';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { VoucherUsageProgress } from '@/components/shared/voucher-usage-progress';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import type { DataTableFeatures } from '@/lib/data-table-features';
import {
  VOUCHER_STATUS_DISPLAY,
  VOUCHER_VISIBILITY_DISPLAY,
} from '@/lib/constants';
import {
  getMultiFilterValues,
  getSingleFilterValue,
} from '@/lib/data-table-filter-helpers';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import { vouchersService } from '@/services/vouchers.service';
import type {
  GetVouchersParams,
  Voucher,
  VoucherStatus,
  VoucherVisibility,
} from '@/types/voucher';

const STATUS_OPTIONS: { label: string; value: VoucherStatus }[] = [
  { label: 'Chờ duyệt', value: 'PENDING_APPROVAL' },
  { label: 'Đang hoạt động', value: 'ACTIVE' },
  { label: 'Tạm dừng', value: 'PAUSED' },
  { label: 'Từ chối', value: 'REJECTED' },
  { label: 'Bị khóa', value: 'LOCKED_BY_ADMIN' },
];

const VISIBILITY_OPTIONS: { label: string; value: VoucherVisibility }[] = [
  { label: 'Công khai', value: 'PUBLIC' },
  { label: 'Riêng tư', value: 'PRIVATE' },
];

export function OrganizerVouchersTable() {
  const router = useRouter();

  const columns = React.useMemo<ColumnDef<DataTableFeatures, Voucher>[]>(
    () => [
      {
        accessorKey: 'code',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <div>
            <p className="font-mono font-semibold text-primary">
              {row.original.code}
            </p>
            <p className="max-w-48 truncate text-xs text-muted-foreground">
              {row.original.name}
            </p>
          </div>
        ),
        meta: {
          label: 'Mã voucher',
          placeholder: 'Tìm mã hoặc tên voucher...',
          variant: 'text',
        },
        enableColumnFilter: true,
        enableHiding: false,
      },
      {
        id: 'scope',
        accessorFn: (row) => row.event?.title ?? 'Tất cả sự kiện',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="block max-w-44 truncate text-sm text-muted-foreground">
            {row.original.event?.title ?? 'Tất cả sự kiện'}
          </span>
        ),
        meta: { label: 'Phạm vi' },
        enableSorting: false,
      },
      {
        id: 'discount',
        accessorFn: (row) => row.discountValue,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <div className="text-sm">
            <p className="font-medium">
              {row.original.discountType === 'PERCENT'
                ? `${row.original.discountValue}%`
                : formatCurrencyVnd(row.original.discountValue)}
            </p>
            {row.original.discountType === 'PERCENT' &&
            row.original.maxDiscountAmount ? (
              <p className="text-xs text-muted-foreground">
                Tối đa {formatCurrencyVnd(row.original.maxDiscountAmount)}
              </p>
            ) : null}
          </div>
        ),
        meta: { label: 'Mức giảm' },
        enableSorting: false,
      },
      {
        accessorKey: 'usedCount',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <VoucherUsageProgress
            usedCount={row.original.usedCount}
            usageLimit={row.original.usageLimit}
            variant="compact"
          />
        ),
        meta: { label: 'Lượt dùng' },
      },
      {
        accessorKey: 'visibility',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => {
          const cfg = VOUCHER_VISIBILITY_DISPLAY[row.original.visibility];
          return (
            <Badge variant="outline" className={cfg.className}>
              {cfg.label}
            </Badge>
          );
        },
        meta: {
          label: 'Hiển thị',
          variant: 'select',
          multiple: false,
          options: VISIBILITY_OPTIONS,
        },
        enableColumnFilter: true,
        enableSorting: false,
      },
      {
        accessorKey: 'status',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => {
          const cfg = VOUCHER_STATUS_DISPLAY[row.original.status];
          return (
            <Badge variant="outline" className={cfg.className}>
              {cfg.label}
            </Badge>
          );
        },
        meta: {
          label: 'Trạng thái',
          variant: 'select',
          multiple: true,
          options: STATUS_OPTIONS,
        },
        enableColumnFilter: true,
        enableSorting: false,
      },
      {
        accessorKey: 'endAt',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {formatDateTime(row.original.endAt)}
          </span>
        ),
        meta: { label: 'Hết hạn' },
      },
      getDataTableActionsColumn({
        getAriaLabel: (row) => `Thao tác cho ${row.original.code}`,
        actions: ({ row }) => (
          <>
            <DropdownMenuItem
              onClick={() =>
                router.push(`/organizer/vouchers/${row.original.id}`)
              }
            >
              <Eye className="size-4" />
              Xem chi tiết
            </DropdownMenuItem>
            {row.original.status !== 'LOCKED_BY_ADMIN' ? (
              <DropdownMenuItem
                onClick={() =>
                  router.push(`/organizer/vouchers/${row.original.id}/edit`)
                }
              >
                Chỉnh sửa
              </DropdownMenuItem>
            ) : null}
          </>
        ),
      }),
    ],
    [router],
  );

  const { table, total, initialLoading, fetching, refetch } =
    useServerTableFetch<Voucher, GetVouchersParams>({
      columns,
      config: { id: 'organizer-vouchers' },
      initialState: {
        columnPinning: { start: [], end: ['actions'] },
      },
      getRowId: (row) => String(row.id),
      buildParams: ({ page, perPage, sort, columnFilters }) => {
        const search = getSingleFilterValue(columnFilters, 'code');
        const visibility = getSingleFilterValue(
          columnFilters,
          'visibility',
        ) as VoucherVisibility | undefined;
        const statuses = getMultiFilterValues(
          columnFilters,
          'status',
        ) as VoucherStatus[] | undefined;

        return {
          queryParams: {
            page,
            perPage,
            search,
            visibility,
            status: statuses,
            sort,
          },
          textFilterKey: JSON.stringify({
            search: search ?? '',
            visibility: visibility ?? '',
            statuses: statuses ?? [],
          }),
        };
      },
      fetcher: (params) => vouchersService.getOrganizerVouchers(params),
      errorMessage: 'Không thể tải danh sách voucher',
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Voucher sự kiện</h1>
          <p className="text-sm text-muted-foreground">
            Tạo và quản lý mã giảm giá tối đa 50%
            {total !== null ? ` (${total} mã)` : ''}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={initialLoading || fetching}
            onClick={() => void refetch()}
          >
            <RefreshCw className={`size-4 ${fetching ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
          <Link
            href="/organizer/vouchers/create"
            className={buttonVariants({ size: 'sm' })}
          >
            <Plus className="size-4" />
            Tạo voucher
          </Link>
        </div>
      </div>

      {initialLoading ? (
        <DataTableSkeleton columnCount={8} rowCount={6} filterCount={3} />
      ) : (
        <div className={fetching ? 'opacity-70 transition-opacity' : undefined}>
          <DataTable table={table}>
            <DataTableToolbar table={table} />
          </DataTable>
        </div>
      )}
    </div>
  );
}
