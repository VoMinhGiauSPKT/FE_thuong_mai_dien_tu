'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Eye, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { getDataTableActionsColumn } from '@/components/data-table/data-table-actions-column';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { VoucherUsageProgress } from '@/components/shared/voucher-usage-progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import {
  VOUCHER_STATUS_DISPLAY,
  VOUCHER_VISIBILITY_DISPLAY,
} from '@/lib/constants';
import type { DataTableFeatures } from '@/lib/data-table-features';
import {
  getMultiFilterValues,
  getSingleFilterValue,
} from '@/lib/data-table-filter-helpers';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import { vouchersService } from '@/services/vouchers.service';
import type {
  GetVouchersParams,
  Voucher,
  VoucherIssuerType,
  VoucherStatus,
} from '@/types/voucher';

export type AdminVoucherTabKey =
  | 'PENDING_APPROVAL'
  | 'PLATFORM'
  | 'ORGANIZER'
  | 'REJECTED';

const ORGANIZER_STATUS_OPTIONS: { label: string; value: VoucherStatus }[] = [
  { label: 'Đang hoạt động', value: 'ACTIVE' },
  { label: 'Tạm dừng', value: 'PAUSED' },
  { label: 'Bị khóa', value: 'LOCKED_BY_ADMIN' },
  { label: 'Chờ duyệt', value: 'PENDING_APPROVAL' },
];

const PLATFORM_STATUS_OPTIONS: { label: string; value: VoucherStatus }[] = [
  { label: 'Đang hoạt động', value: 'ACTIVE' },
  { label: 'Tạm dừng', value: 'PAUSED' },
];

interface AdminVouchersTableProps {
  tab: AdminVoucherTabKey;
  description: string;
}

export function AdminVouchersTable({
  tab,
  description,
}: AdminVouchersTableProps) {
  const router = useRouter();
  const isPlatformTab = tab === 'PLATFORM';
  const showStatusFilter = tab === 'PLATFORM' || tab === 'ORGANIZER';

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
          placeholder: 'Tìm mã, tên, nhà tổ chức...',
          variant: 'text',
        },
        enableColumnFilter: true,
        enableHiding: false,
      },
      {
        id: 'owner',
        accessorFn: (row) =>
          row.organizer?.organizationName ||
          row.organizer?.fullName ||
          row.event?.title ||
          '',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => {
          const v = row.original;
          const scope = v.event
            ? v.event.title
            : v.category
              ? `Danh mục: ${v.category.name}`
              : isPlatformTab
                ? 'Toàn sàn'
                : 'Tất cả sự kiện';
          return (
            <div className="max-w-48 text-sm">
              {!isPlatformTab && v.organizer ? (
                <p className="truncate font-medium">
                  {v.organizer.organizationName || v.organizer.fullName}
                </p>
              ) : null}
              <p className="truncate text-xs text-muted-foreground">{scope}</p>
            </div>
          );
        },
        meta: { label: isPlatformTab ? 'Phạm vi' : 'Nhà tổ chức' },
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
        meta: { label: 'Hiển thị' },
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
        meta: showStatusFilter
          ? {
              label: 'Trạng thái',
              variant: 'select',
              multiple: true,
              options: isPlatformTab
                ? PLATFORM_STATUS_OPTIONS
                : ORGANIZER_STATUS_OPTIONS,
            }
          : { label: 'Trạng thái' },
        enableColumnFilter: showStatusFilter,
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
              onClick={() => router.push(`/admin/vouchers/${row.original.id}`)}
            >
              <Eye className="size-4" />
              Xem chi tiết
            </DropdownMenuItem>
            {row.original.issuerType === 'PLATFORM' ? (
              <DropdownMenuItem
                onClick={() =>
                  router.push(`/admin/vouchers/${row.original.id}/edit`)
                }
              >
                Chỉnh sửa
              </DropdownMenuItem>
            ) : null}
          </>
        ),
      }),
    ],
    [isPlatformTab, showStatusFilter, router],
  );

  const { table, total, initialLoading, fetching, refetch } =
    useServerTableFetch<Voucher, GetVouchersParams>({
      columns,
      config: { id: `admin-vouchers-${tab.toLowerCase()}` },
      initialState: {
        columnPinning: { start: [], end: ['actions'] },
      },
      getRowId: (row) => String(row.id),
      buildParams: ({ page, perPage, sort, columnFilters }) => {
        const search = getSingleFilterValue(columnFilters, 'code');
        const filteredStatuses = getMultiFilterValues(
          columnFilters,
          'status',
        ) as VoucherStatus[] | undefined;

        let issuerType: VoucherIssuerType | undefined;
        let status: VoucherStatus | VoucherStatus[] | undefined =
          filteredStatuses;

        if (tab === 'PENDING_APPROVAL') {
          issuerType = 'ORGANIZER';
          status = 'PENDING_APPROVAL';
        } else if (tab === 'REJECTED') {
          issuerType = 'ORGANIZER';
          status = 'REJECTED';
        } else if (tab === 'PLATFORM') {
          issuerType = 'PLATFORM';
        } else if (tab === 'ORGANIZER') {
          issuerType = 'ORGANIZER';
        }

        return {
          queryParams: {
            page,
            perPage,
            issuerType,
            status,
            search,
            sort,
          },
          textFilterKey: JSON.stringify({
            tab,
            search: search ?? '',
            statuses: filteredStatuses ?? [],
          }),
        };
      },
      fetcher: (params) => vouchersService.getAdminVouchers(params),
      errorMessage: 'Không thể tải danh sách voucher',
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {description}
          {total !== null ? ` (${total} mã)` : ''}
        </p>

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
      </div>

      {initialLoading ? (
        <DataTableSkeleton
          columnCount={8}
          rowCount={6}
          filterCount={showStatusFilter ? 2 : 1}
        />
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
