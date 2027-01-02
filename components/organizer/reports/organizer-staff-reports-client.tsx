'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  Calendar,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Eye,
  Hash,
  Hourglass,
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
import { StaffReportStatusBadge } from '@/components/shared/staff-reports/staff-report-status-badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { STAFF_REPORT_STATUS_DISPLAY } from '@/lib/constants';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import { formatDateTime } from '@/lib/format';
import { staffReportService } from '@/services/staff-report.service';
import type {
  GetStaffReportsParams,
  StaffReportItem,
  StaffReportStatus,
  StaffReportSummary,
} from '@/types/staff-report';

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

const KPI_ITEMS: readonly {
  key: keyof StaffReportSummary;
  label: string;
  valueClassName: string;
  iconWrapClassName: string;
  icon: typeof ClipboardCheck;
}[] = [
  {
    key: 'totalReports',
    label: 'Tổng báo cáo',
    valueClassName: 'text-foreground',
    iconWrapClassName: 'bg-primary/10 text-primary',
    icon: ClipboardCheck,
  },
  {
    key: 'openCount',
    label: 'Chờ kiểm tra',
    valueClassName: 'text-amber-600',
    iconWrapClassName: 'bg-amber-50 text-amber-600',
    icon: Clock3,
  },
  {
    key: 'inProgressCount',
    label: 'Đang xử lý',
    valueClassName: 'text-sky-600',
    iconWrapClassName: 'bg-sky-50 text-sky-600',
    icon: Hourglass,
  },
  {
    key: 'resolvedCount',
    label: 'Đã xử lý',
    valueClassName: 'text-emerald-600',
    iconWrapClassName: 'bg-emerald-50 text-emerald-600',
    icon: CheckCircle2,
  },
];

export function OrganizerStaffReportsClient() {
  const router = useRouter();
  const [summary, setSummary] = React.useState<StaffReportSummary>({
    totalReports: 0,
    openCount: 0,
    inProgressCount: 0,
    resolvedCount: 0,
  });
  const [staffOptions, setStaffOptions] = React.useState<
    Array<{ label: string; value: string }>
  >([]);

  const columns = React.useMemo<ColumnDef<DataTableFeatures, StaffReportItem>[]>(
    () => [
      {
        accessorKey: 'id',
        size: 72,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <Link
            href={`/organizer/reports/${row.original.id}`}
            className="font-mono text-xs text-muted-foreground hover:text-foreground"
          >
            #{row.original.id}
          </Link>
        ),
        meta: { label: 'Mã', icon: Hash },
        enableHiding: false,
      },
      {
        id: 'event',
        accessorFn: (row) => row.event?.title ?? `Sự kiện #${row.eventId}`,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => {
          const title = row.original.event?.title ?? `Sự kiện #${row.original.eventId}`;
          return (
            <span className="block max-w-52 truncate font-medium" title={title}>
              {title}
            </span>
          );
        },
        meta: {
          label: 'Sự kiện',
          placeholder: 'Tìm mã hóa đơn, ghi chú, tên...',
          variant: 'text',
          icon: Calendar,
        },
        enableColumnFilter: true,
        enableSorting: false,
      },
      {
        id: 'staffId',
        accessorFn: (row) => String(row.staffId),
        header: () => (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium">
            <User className="size-3.5" />
            Nhân viên
          </span>
        ),
        cell: ({ row }) => (
          <span className="text-xs">
            {row.original.staff?.fullName ?? `NV #${row.original.staffId}`}
          </span>
        ),
        meta: {
          label: 'Nhân viên',
          variant: 'select',
          multiple: false,
          icon: User,
          options: staffOptions,
        },
        enableColumnFilter: staffOptions.length > 0,
        enableSorting: false,
      },
      {
        accessorKey: 'status',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <StaffReportStatusBadge status={row.original.status} />
        ),
        meta: {
          label: 'Trạng thái',
          variant: 'select',
          multiple: false,
          options: (
            Object.entries(STAFF_REPORT_STATUS_DISPLAY) as [
              StaffReportStatus,
              { label: string; className: string },
            ][]
          ).map(([value, meta]) => ({ label: meta.label, value })),
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: 'createdAt',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-xs whitespace-nowrap text-muted-foreground">
            {formatDateTime(row.original.createdAt)}
          </span>
        ),
        meta: { label: 'Ngày gửi', icon: CalendarDays },
      },
      getDataTableActionsColumn({
        getAriaLabel: (row) => `Thao tác báo cáo #${row.original.id}`,
        actions: ({ row }) => (
          <DropdownMenuItem
            onClick={() => router.push(`/organizer/reports/${row.original.id}`)}
          >
            <Eye className="size-4" />
            {row.original.status === 'RESOLVED'
              ? 'Xem chi tiết'
              : 'Kiểm tra & Xử lý'}
          </DropdownMenuItem>
        ),
      }),
    ],
    [staffOptions, router],
  );

  const { table, initialLoading, fetching, refetch } = useServerTableFetch<
    StaffReportItem,
    GetStaffReportsParams
  >({
    columns,
    config: {
      id: 'organizer-reports',
      defaultSorting: [{ id: 'createdAt', desc: true }],
      pageSizeOptions: PAGE_SIZE_OPTIONS,
    },
    initialState: {
      columnPinning: { start: [], end: ['actions'] },
    },
    getRowId: (row) => String(row.id),
    buildParams: ({ page, perPage, sort, columnFilters }) => {
      const search = getSingleFilterValue(columnFilters, 'event');
      const staffIdRaw = getSingleFilterValue(columnFilters, 'staffId');
      const statusRaw = getSingleFilterValue(columnFilters, 'status') as
        | StaffReportStatus
        | undefined;
      const parsedStaffId = staffIdRaw ? Number(staffIdRaw) : undefined;

      return {
        queryParams: {
          page,
          perPage,
          search,
          staffId:
            parsedStaffId && Number.isInteger(parsedStaffId)
              ? parsedStaffId
              : undefined,
          status: statusRaw,
          sort,
        },
        textFilterKey: JSON.stringify({ search: search ?? '' }),
      };
    },
    fetcher: async (params) => {
      const res = await staffReportService.getOrganizerReports(params);
      setSummary(res.summary);
      setStaffOptions(
        res.filterOptions.staffList.map((s) => ({
          label: s.fullName,
          value: String(s.id),
        })),
      );
      return {
        data: res.data,
        meta: res.meta,
      };
    },
    errorMessage: 'Không thể tải danh sách báo cáo',
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground">
          <ClipboardCheck className="size-5 text-primary" />
          Báo cáo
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
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {KPI_ITEMS.map((kpi) => {
            const Icon = kpi.icon;
            return (
              <Card key={kpi.key} size="sm">
                <CardContent className="flex items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <p className="text-xs font-medium text-muted-foreground">
                      {kpi.label}
                    </p>
                    <p
                      className={`text-2xl font-bold tabular-nums ${kpi.valueClassName}`}
                    >
                      {summary[kpi.key].toLocaleString('vi-VN')}
                    </p>
                  </div>
                  <div
                    className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${kpi.iconWrapClassName}`}
                  >
                    <Icon className="size-4" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {initialLoading ? (
        <DataTableSkeleton columnCount={6} rowCount={6} filterCount={3} />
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
