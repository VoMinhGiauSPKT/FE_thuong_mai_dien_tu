'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-table/data-table';
import { getDataTableActionsColumn } from '@/components/data-table/data-table-actions-column';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { BannerStatusBadge } from '@/components/shared/banner-status-badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { SessionExpiredError } from '@/lib/api';
import { BANNER_FILTER_TABS } from '@/lib/constants';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import { formatCurrencyVnd, formatDate } from '@/lib/format';
import { bannersService } from '@/services/banners.service';
import type {
  AdminBannerSummary,
  BannerBookingItem,
  BannerFilterGroup,
  GetBannerBookingsParams,
} from '@/types/banner';

function AdminBannersTable({ group }: { group: BannerFilterGroup }) {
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
        meta: { label: 'Mã' },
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
          placeholder: 'Tìm mã, sự kiện, nhà tổ chức...',
          variant: 'text',
        },
        enableColumnFilter: true,
        enableSorting: false,
      },
      {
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
        meta: { label: 'Số tiền' },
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
            onClick={() => router.push(`/admin/banners/${row.original.id}`)}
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
        id: `admin-banners-${group.toLowerCase()}`,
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
      fetcher: (params) => bannersService.getAdminBookings(params),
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
        <DataTableSkeleton columnCount={8} rowCount={5} filterCount={1} />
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

export function AdminBannersClient() {
  const [group, setGroup] =
    React.useState<BannerFilterGroup>('PENDING_APPROVAL');
  const [summary, setSummary] = React.useState<AdminBannerSummary | null>(null);

  React.useEffect(() => {
    let ignore = false;
    async function run() {
      try {
        const sumRes = await bannersService.getAdminSummary();
        if (!ignore) setSummary(sumRes);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải thông tin tổng quan banner',
        );
      }
    }
    void run();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Quản lý Banner trang chủ
        </h1>
        <p className="text-sm text-muted-foreground">
          Xét duyệt yêu cầu quảng cáo 5 vị trí banner trang chủ từ Nhà tổ chức.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Đang hiển thị</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums">
              {summary
                ? `${summary.activeSlotsCount} / ${summary.totalSlots}`
                : '—'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Chờ duyệt</CardDescription>
            <CardTitle className="text-2xl font-bold text-amber-600 tabular-nums">
              {summary ? summary.pendingApprovalCount : '—'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Tổng doanh thu Banner</CardDescription>
            <CardTitle className="text-2xl font-bold text-emerald-700 tabular-nums">
              {summary ? formatCurrencyVnd(summary.totalBannerRevenue) : '—'}
            </CardTitle>
          </CardHeader>
        </Card>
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

      <AdminBannersTable key={group} group={group} />
    </div>
  );
}
