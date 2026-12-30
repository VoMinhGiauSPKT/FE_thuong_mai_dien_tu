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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { formatCurrencyVnd, formatDate } from '@/lib/format';
import { payoutsService } from '@/services/payouts.service';
import type {
  AdminPayoutItem,
  AdminPayoutsKpis,
  GetAdminPayoutsParams,
  PayoutTab,
} from '@/types/payout';

export function AdminPayoutsTable({
  tab,
  onKpisLoaded,
}: {
  tab: PayoutTab;
  onKpisLoaded: (kpis: AdminPayoutsKpis) => void;
}) {
  const router = useRouter();

  const columns = React.useMemo<ColumnDef<DataTableFeatures, AdminPayoutItem>[]>(
    () => [
      {
        accessorKey: 'eventId',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="font-mono text-muted-foreground">
            #{row.original.eventId}
          </span>
        ),
        meta: {
          label: 'Mã',
        },
        enableHiding: false,
        enableSorting: false,
      },
      {
        accessorKey: 'title',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="block max-w-xs truncate font-medium">
            {row.original.title}
          </span>
        ),
        meta: {
          label: 'Sự kiện',
          placeholder: 'Tìm sự kiện, nhà tổ chức...',
          variant: 'text',
        },
        enableColumnFilter: true,
        enableSorting: false,
      },
      {
        accessorKey: 'organizerName',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="block max-w-44 truncate text-sm text-muted-foreground">
            {row.original.organizerName}
          </span>
        ),
        meta: {
          label: 'Nhà tổ chức',
        },
        enableSorting: false,
      },
      {
        accessorKey: 'payoutDueAt',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {formatDate(row.original.payoutDueAt)}
          </span>
        ),
        meta: {
          label: 'Ngày giải ngân',
        },
        enableSorting: false,
      },
      {
        id: 'amount',
        accessorFn: (row) =>
          tab === 'PAID' ? row.paidOutAmount : row.remainingAmount,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span
            className={`font-semibold tabular-nums ${
              tab === 'PAID' ? 'text-emerald-700' : 'text-foreground'
            }`}
          >
            {formatCurrencyVnd(
              tab === 'PAID'
                ? row.original.paidOutAmount
                : row.original.remainingAmount,
            )}
          </span>
        ),
        meta: {
          label: tab === 'PAID' ? 'Đã giải ngân' : 'Cần chuyển',
        },
        enableSorting: false,
      },
      {
        id: 'payoutState',
        accessorFn: (row) => row.bucket,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => {
          const item = row.original;
          if (tab === 'PAID') {
            return (
              <Badge
                variant="outline"
                className="border-emerald-200 bg-emerald-50 text-emerald-700"
              >
                Đã giải ngân
              </Badge>
            );
          }
          if (item.openComplaintsCount > 0) {
            return (
              <Badge
                variant="outline"
                className="border-amber-300 bg-amber-50 text-amber-800"
              >
                {item.openComplaintsCount} khiếu nại mở
              </Badge>
            );
          }
          if (item.isDue) {
            return (
              <Badge
                variant="outline"
                className="border-primary/30 bg-accent text-primary"
              >
                Cần giải ngân
              </Badge>
            );
          }
          return <Badge variant="outline">Chưa đến hạn</Badge>;
        },
        meta: {
          label: 'Trạng thái',
        },
        enableSorting: false,
      },
      getDataTableActionsColumn({
        getAriaLabel: (row) => `Thao tác cho ${row.original.title}`,
        actions: ({ row }) => (
          <DropdownMenuItem
            onClick={() =>
              router.push(`/admin/payouts/${row.original.eventId}`)
            }
          >
            Xem chi tiết
          </DropdownMenuItem>
        ),
      }),
    ],
    [router, tab],
  );

  const { table, total, initialLoading, fetching, refetch } =
    useServerTableFetch<AdminPayoutItem, GetAdminPayoutsParams>({
      columns,
      config: {
        id: `admin-payouts-${tab.toLowerCase()}`,
      },
      initialState: {
        columnPinning: {
          start: [],
          end: ['actions'],
        },
      },
      getRowId: (row) => String(row.eventId),
      buildParams: ({ page, perPage, sort, columnFilters }) => {
        const search = getSingleFilterValue(columnFilters, 'title');
        return {
          queryParams: {
            tab,
            page,
            perPage,
            search,
            sort,
          },
          textFilterKey: JSON.stringify({
            tab,
            search: search ?? '',
          }),
        };
      },
      fetcher: async (params) => {
        const res = await payoutsService.getAdminPayouts(params);
        onKpisLoaded(res.kpis);
        return {
          data: res.data,
          meta: res.meta,
        };
      },
      errorMessage: 'Không thể tải danh sách giải ngân',
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {tab === 'DUE'
            ? 'Sự kiện đã đến ngày giải ngân'
            : tab === 'NOT_DUE'
              ? 'Sự kiện đang tạm giữ tiền, chưa đến ngày giải ngân'
              : 'Sự kiện đã giải ngân hoàn tất'}
          {total !== null ? ` (${total} sự kiện)` : ''}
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
        <DataTableSkeleton columnCount={7} rowCount={6} filterCount={1} />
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
