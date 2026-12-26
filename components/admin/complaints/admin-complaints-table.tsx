'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Eye,
  Hash,
  Hourglass,
  MessageSquareWarning,
  RefreshCw,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { getDataTableActionsColumn } from '@/components/data-table/data-table-actions-column';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { ComplaintStatusBadge } from '@/components/shared/complaint-shared';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { COMPLAINT_STATUS_DISPLAY } from '@/lib/constants';
import type { DataTableFeatures } from '@/lib/data-table-features';
import {
  getMultiFilterValues,
  getSingleFilterValue,
} from '@/lib/data-table-filter-helpers';
import { formatDateTime } from '@/lib/format';
import { complaintsService } from '@/services/complaints.service';
import type {
  AdminComplaint,
  ComplaintStatus,
  ComplaintSummary,
  GetAdminComplaintsParams,
} from '@/types/complaint';

const ADMIN_COMPLAINT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

const ADMIN_KPI_ITEMS: readonly {
  key: keyof ComplaintSummary;
  label: string;
  valueClassName: string;
  iconWrapClassName: string;
  icon: typeof MessageSquareWarning;
}[] = [
  {
    key: 'totalComplaints',
    label: 'Tổng khiếu nại',
    valueClassName: 'text-foreground',
    iconWrapClassName: 'bg-primary/10 text-primary',
    icon: MessageSquareWarning,
  },
  {
    key: 'pendingCount',
    label: 'Chờ xử lý',
    valueClassName: 'text-amber-600',
    iconWrapClassName: 'bg-amber-50 text-amber-600',
    icon: Clock3,
  },
  {
    key: 'processingCount',
    label: 'Đang xử lý',
    valueClassName: 'text-sky-600',
    iconWrapClassName: 'bg-sky-50 text-sky-600',
    icon: Hourglass,
  },
  {
    key: 'resolvedCount',
    label: 'Hoàn thành xử lý',
    valueClassName: 'text-emerald-600',
    iconWrapClassName: 'bg-emerald-50 text-emerald-600',
    icon: CheckCircle2,
  },
];

export function AdminComplaintsTable() {
  const router = useRouter();
  const [summary, setSummary] = React.useState<ComplaintSummary>({
    totalComplaints: 0,
    pendingCount: 0,
    processingCount: 0,
    resolvedCount: 0,
  });

  const columns = React.useMemo<ColumnDef<DataTableFeatures, AdminComplaint>[]>(
    () => [
      {
        accessorKey: 'id',
        size: 75,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <Link
            href={`/admin/complaints/${row.original.id}`}
            className="font-mono text-muted-foreground hover:text-primary hover:underline"
          >
            #{row.original.id}
          </Link>
        ),
        meta: {
          label: 'Mã số',
          icon: Hash,
        },
        enableHiding: false,
      },
      {
        id: 'event',
        size: 260,
        accessorFn: (row) => row.event?.title ?? '',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => {
          const event = row.original.event;
          const title = event?.title ?? `Sự kiện #${row.original.eventId}`;
          return (
            <div className="min-w-0 pr-2">
              <p className="truncate font-medium text-foreground" title={title}>
                {title}
              </p>
            </div>
          );
        },
        meta: {
          label: 'Sự kiện',
          placeholder: 'Tìm tên sự kiện, khách hàng...',
          variant: 'text',
          icon: Calendar,
        },
        enableColumnFilter: true,
        enableSorting: false,
      },
      {
        id: 'complainer',
        size: 190,
        accessorFn: (row) => row.complainer?.fullName ?? '',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <div className="min-w-0 pr-2">
            <p className="truncate font-medium text-foreground">
              {row.original.complainer?.fullName ?? 'Người tham dự'}
            </p>
          </div>
        ),
        meta: {
          label: 'Người khiếu nại',
          icon: User,
        },
        enableSorting: false,
      },
      {
        accessorKey: 'status',
        size: 175,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <div className="pr-2">
            <ComplaintStatusBadge
              status={row.original.status}
              className="max-w-full"
            />
          </div>
        ),
        meta: {
          label: 'Trạng thái',
          variant: 'select',
          multiple: true,
          icon: Clock3,
          options: [
            {
              label: COMPLAINT_STATUS_DISPLAY.PENDING.label,
              value: 'PENDING',
            },
            {
              label: COMPLAINT_STATUS_DISPLAY.PROCESSING.label,
              value: 'PROCESSING',
            },
            {
              label: COMPLAINT_STATUS_DISPLAY.RESOLVED.label,
              value: 'RESOLVED',
            },
          ],
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: 'createdAt',
        size: 145,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {formatDateTime(row.original.createdAt)}
          </span>
        ),
        meta: {
          label: 'Ngày gửi',
          icon: CalendarDays,
        },
      },
      getDataTableActionsColumn({
        getAriaLabel: (row) => `Xử lý khiếu nại #${row.original.id}`,
        actions: ({ row }) => {
          const item = row.original;
          return (
            <>
              <DropdownMenuItem
                onClick={() => router.push(`/admin/complaints/${item.id}`)}
              >
                <Eye className="size-4" />
                {item.status === 'RESOLVED'
                  ? 'Xem chi tiết'
                  : 'Xem chi tiết & Xử lý'}
              </DropdownMenuItem>
              {item.status !== 'RESOLVED' ? (
                <DropdownMenuItem
                  onClick={() =>
                    router.push(`/admin/complaints/${item.id}?mode=resolve`)
                  }
                >
                  <CheckCircle2 className="size-4" />
                  Chốt kết quả xử lý
                </DropdownMenuItem>
              ) : null}
            </>
          );
        },
      }),
    ],
    [router],
  );

  const { table, initialLoading, fetching, refetch } = useServerTableFetch<
    AdminComplaint,
    GetAdminComplaintsParams
  >({
    columns,
    config: {
      id: 'admin-complaints',
      defaultSorting: [{ id: 'createdAt', desc: true }],
      pageSizeOptions: ADMIN_COMPLAINT_PAGE_SIZE_OPTIONS,
    },
    initialState: {
      columnPinning: {
        start: [],
        end: ['actions'],
      },
    },
    getRowId: (row) => String(row.id),
    buildParams: ({ page, perPage, sort, columnFilters }) => {
      const search = getSingleFilterValue(columnFilters, 'event');
      const statusValues = getMultiFilterValues(columnFilters, 'status') as
        | ComplaintStatus[]
        | undefined;

      return {
        queryParams: {
          page,
          perPage,
          search,
          status: statusValues?.length ? statusValues : undefined,
          sort,
        },
        textFilterKey: JSON.stringify({
          search: search ?? '',
        }),
      };
    },
    fetcher: async (params) => {
      const res = await complaintsService.getAdminComplaints(params);
      setSummary(res.summary);
      return res;
    },
    errorMessage: 'Không thể tải danh sách khiếu nại',
  });

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <MessageSquareWarning className="size-5 text-primary" />
          Quản lý Khiếu nại
        </h1>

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
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-24 w-full rounded-xl" />
            ))}
          </div>
          <DataTableSkeleton columnCount={6} rowCount={6} filterCount={2} />
        </div>
      ) : (
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ADMIN_KPI_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.key}>
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="space-y-1">
                      <p className="text-xs font-medium text-muted-foreground">
                        {item.label}
                      </p>
                      <p
                        className={`text-2xl font-bold ${item.valueClassName}`}
                      >
                        {summary[item.key]}
                      </p>
                    </div>
                    <div
                      className={`flex size-10 items-center justify-center rounded-lg ${item.iconWrapClassName}`}
                    >
                      <Icon className="size-5" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div
            className={
              fetching ? 'min-w-0 opacity-70 transition-opacity' : 'min-w-0'
            }
          >
            <DataTable table={table}>
              <DataTableToolbar table={table} />
            </DataTable>
          </div>
        </div>
      )}
    </div>
  );
}
