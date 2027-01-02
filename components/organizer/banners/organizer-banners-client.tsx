'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Plus, RefreshCw } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { getDataTableActionsColumn } from '@/components/data-table/data-table-actions-column';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { BannerStatusBadge } from '@/components/shared/banner-status-badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { BANNER_FILTER_TABS } from '@/lib/constants';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import { formatCurrencyVnd, formatDate } from '@/lib/format';
import { bannersService } from '@/services/banners.service';
import type {
  BannerBookingItem,
  BannerFilterGroup,
  GetBannerBookingsParams,
} from '@/types/banner';

function OrganizerBannersTable({ group }: { group: BannerFilterGroup }) {
  const router = useRouter();

  const columns = React.useMemo<
    ColumnDef<DataTableFeatures, BannerBookingItem>[]
  >(
    () => [
      {
        accessorKey: 'bookingCode',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            {row.original.bookingCode}
          </span>
        ),
        meta: { label: 'Mã đăng ký' },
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
          placeholder: 'Tìm mã hoặc tên sự kiện...',
          variant: 'text',
        },
        enableColumnFilter: true,
        enableSorting: false,
      },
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
        meta: { label: 'Chi phí' },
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
            onClick={() => router.push(`/organizer/banners/${row.original.id}`)}
          >
            Xem chi tiết
          </DropdownMenuItem>
        ),
      }),
    ],
    [router],
  );

  const { table, initialLoading, fetching, refetch, total } =
    useServerTableFetch<BannerBookingItem, GetBannerBookingsParams>({
      columns,
      config: {
        id: `organizer-banners-${group.toLowerCase()}`,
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
      fetcher: (params) => bannersService.getOrganizerBookings(params),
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
        <DataTableSkeleton columnCount={7} rowCount={5} filterCount={1} />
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

export function OrganizerBannersClient() {
  const [group, setGroup] =
    React.useState<BannerFilterGroup>('PENDING_APPROVAL');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Quảng cáo Banner trang chủ
          </h1>
          <p className="text-sm text-muted-foreground">
            Đăng ký 1 trong 5 vị trí banner nổi bật (hiển thị 7 ngày). Admin
            duyệt xong mới thanh toán VietQR.
          </p>
        </div>

        <Link href="/organizer/banners/create" className={buttonVariants()}>
          <Plus className="size-4" />
          Đăng ký Banner
        </Link>
      </div>

      <Tabs
        value={group}
        onValueChange={(value) => {
          if (value) setGroup(value as BannerFilterGroup);
        }}
      >
        <TabsList>
          {BANNER_FILTER_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <OrganizerBannersTable key={group} group={group} />
    </div>
  );
}
