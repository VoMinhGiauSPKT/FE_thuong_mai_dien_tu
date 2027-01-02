'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { getDataTableActionsColumn } from '@/components/data-table/data-table-actions-column';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { BannerStatusBadge } from '@/components/shared/banner-status-badge';
import { Button } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import { formatCurrencyVnd, formatDate } from '@/lib/format';
import { bannersService } from '@/services/banners.service';
import type {
  BannerBookingItem,
  BannerFilterGroup,
  GetBannerBookingsParams,
} from '@/types/banner';

interface BannerBookingsTableProps {
  mode: 'admin' | 'organizer';
  group: BannerFilterGroup;
}

export function BannerBookingsTable({ mode, group }: BannerBookingsTableProps) {
  const router = useRouter();
  const isAdmin = mode === 'admin';
  const basePath = isAdmin ? '/admin/banners' : '/organizer/banners';

  const columns = React.useMemo<
    ColumnDef<DataTableFeatures, BannerBookingItem>[]
  >(() => {
    const baseColumns: ColumnDef<DataTableFeatures, BannerBookingItem>[] = [
      {
        accessorKey: 'bookingCode',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.bookingCode}
          </span>
        ),
        meta: { label: isAdmin ? 'Mã' : 'Mã đăng ký' },
        enableSorting: false,
      },
      {
        id: 'eventTitle',
        accessorFn: (row) => row.event?.title ?? '',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="block max-w-xs truncate font-medium">
            {row.original.event?.title ?? `#${row.original.eventId}`}
          </span>
        ),
        meta: {
          label: 'Sự kiện',
          placeholder: isAdmin
            ? 'Tìm mã, sự kiện, nhà tổ chức...'
            : 'Tìm mã hoặc tên sự kiện...',
          variant: 'text',
        },
        enableColumnFilter: true,
        enableSorting: false,
      },
    ];

    if (isAdmin) {
      baseColumns.push({
        id: 'organizer',
        accessorFn: (row) =>
          row.organizer?.organizationName ?? row.organizer?.fullName ?? '',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {row.original.organizer?.organizationName ||
              row.original.organizer?.fullName ||
              '—'}
          </span>
        ),
        meta: { label: 'Nhà tổ chức' },
        enableSorting: false,
      });
    }

    baseColumns.push(
      {
        accessorKey: 'slotNumber',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => <span>Vị trí {row.original.slotNumber}</span>,
        meta: { label: 'Vị trí' },
      },
      {
        accessorKey: 'startAt',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
            {formatDate(row.original.startAt)} –{' '}
            {formatDate(row.original.endAt)}
          </span>
        ),
        meta: { label: 'Thời gian' },
      },
      {
        accessorKey: 'amount',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="font-semibold tabular-nums">
            {formatCurrencyVnd(row.original.amount)}
          </span>
        ),
        meta: { label: isAdmin ? 'Số tiền' : 'Chi phí' },
      },
      {
        accessorKey: 'status',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => <BannerStatusBadge status={row.original.status} />,
        meta: { label: 'Trạng thái' },
        enableSorting: false,
      },
      getDataTableActionsColumn<BannerBookingItem>({
        getAriaLabel: (row) => `Thao tác cho ${row.original.bookingCode}`,
        actions: ({ row }) => (
          <DropdownMenuItem
            onClick={() => router.push(`${basePath}/${row.original.id}`)}
          >
            Xem chi tiết
          </DropdownMenuItem>
        ),
      }),
    );

    return baseColumns;
  }, [basePath, isAdmin, router]);

  const { table, initialLoading, fetching, refetch, total } =
    useServerTableFetch<BannerBookingItem, GetBannerBookingsParams>({
      columns,
      config: {
        id: `${mode}-banners-${group.toLowerCase()}`,
      },
      initialState: {
        columnPinning: { start: [], end: ['actions'] },
      },
      getRowId: (row) => String(row.id),
      buildParams: ({ page, perPage, sort, columnFilters }) => {
        const search = getSingleFilterValue(columnFilters, 'eventTitle');
        return {
          queryParams: {
            group,
            page,
            perPage,
            search,
            sort,
          },
          textFilterKey: JSON.stringify({
            group,
            search: search ?? '',
          }),
        };
      },
      fetcher: (params) =>
        isAdmin
          ? bannersService.getAdminBookings(params)
          : bannersService.getOrganizerBookings(params),
      errorMessage: 'Không thể tải danh sách đăng ký banner',
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {total !== null ? `${total} đăng ký banner` : 'Đang tải...'}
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
          columnCount={isAdmin ? 8 : 7}
          rowCount={5}
          filterCount={1}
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
