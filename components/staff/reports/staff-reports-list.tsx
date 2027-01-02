'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  Calendar,
  CalendarDays,
  ClipboardList,
  Eye,
  Hash,
  Plus,
  RefreshCw,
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
import { Button, buttonVariants } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { STAFF_REPORT_STATUS_DISPLAY } from '@/lib/constants';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import { formatDateTime } from '@/lib/format';
import { staffReportService } from '@/services/staff-report.service';
import type {
  GetStaffReportsParams,
  StaffReportEventOption,
  StaffReportItem,
  StaffReportStatus,
} from '@/types/staff-report';

const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

function StaffReportsTable({
  events,
}: {
  events: StaffReportEventOption[];
}) {
  const router = useRouter();

  const eventOptions = React.useMemo(
    () =>
      events.map((ev) => ({
        label: ev.title,
        value: String(ev.id),
      })),
    [events],
  );

  const columns = React.useMemo<ColumnDef<DataTableFeatures, StaffReportItem>[]>(
    () => [
      {
        accessorKey: 'id',
        size: 72,
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <Link
            href={`/staff/reports/${row.original.id}`}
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
          placeholder: 'Tìm mã hóa đơn, ghi chú, sự kiện...',
          variant: 'text',
          icon: Calendar,
        },
        enableColumnFilter: true,
        enableSorting: false,
      },
      {
        id: 'eventId',
        accessorFn: (row) => String(row.eventId),
        header: () => 'Lọc sự kiện',
        cell: () => null,
        meta: {
          label: 'Sự kiện phụ trách',
          variant: 'select',
          multiple: false,
          icon: CalendarDays,
          options: eventOptions,
        },
        enableColumnFilter: eventOptions.length > 0,
        enableSorting: false,
        enableHiding: false,
      },
      {
        accessorKey: 'note',
        header: () => 'Ghi chú',
        cell: ({ row }) => (
          <span
            className="block max-w-60 truncate text-xs text-muted-foreground"
            title={row.original.note}
          >
            {row.original.note}
          </span>
        ),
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
            onClick={() => router.push(`/staff/reports/${row.original.id}`)}
          >
            <Eye className="size-4" />
            Xem chi tiết
          </DropdownMenuItem>
        ),
      }),
    ],
    [eventOptions, router],
  );

  const { table, total, initialLoading, fetching, refetch } =
    useServerTableFetch<StaffReportItem, GetStaffReportsParams>({
      columns,
      config: {
        id: 'staff-reports',
        defaultSorting: [{ id: 'createdAt', desc: true }],
        pageSizeOptions: PAGE_SIZE_OPTIONS,
      },
      initialState: {
        columnVisibility: { eventId: false },
        columnPinning: { start: [], end: ['actions'] },
      },
      getRowId: (row) => String(row.id),
      buildParams: ({ page, perPage, sort, columnFilters }) => {
        const search = getSingleFilterValue(columnFilters, 'event');
        const eventIdRaw = getSingleFilterValue(columnFilters, 'eventId');
        const statusRaw = getSingleFilterValue(columnFilters, 'status') as
          | StaffReportStatus
          | undefined;
        const parsedEventId = eventIdRaw ? Number(eventIdRaw) : undefined;

        return {
          queryParams: {
            page,
            perPage,
            search,
            eventId:
              parsedEventId && Number.isInteger(parsedEventId)
                ? parsedEventId
                : undefined,
            status: statusRaw,
            sort,
          },
          textFilterKey: JSON.stringify({ search: search ?? '' }),
        };
      },
      fetcher: (params) => staffReportService.getMyReports(params),
      errorMessage: 'Không thể tải danh sách báo cáo',
    });

  return (
    <div className="mx-auto w-full max-w-6xl space-y-4 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight text-foreground">
            <ClipboardList className="size-5 text-primary" />
            Báo cáo
          </h1>
          <p className="text-xs text-muted-foreground">
            {total !== null
              ? `Đã gửi ${total} báo cáo cho Nhà tổ chức.`
              : 'Danh sách báo cáo thuộc các sự kiện bạn đảm nhận.'}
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
            href="/staff/reports/create"
            className={buttonVariants({ size: 'sm' })}
          >
            <Plus className="size-4" />
            Tạo báo cáo
          </Link>
        </div>
      </div>

      {initialLoading ? (
        <DataTableSkeleton columnCount={6} rowCount={5} filterCount={3} />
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

export function StaffReportsList() {
  const [events, setEvents] = React.useState<StaffReportEventOption[]>([]);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let ignore = false;
    async function loadEvents() {
      try {
        const list = await staffReportService.getStaffEvents();
        if (!ignore) setEvents(list);
      } catch {
        // Bảng vẫn hiển thị nếu không tải được bộ lọc phụ
      } finally {
        if (!ignore) setReady(true);
      }
    }
    void loadEvents();
    return () => {
      ignore = true;
    };
  }, []);

  if (!ready) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
        <DataTableSkeleton columnCount={6} rowCount={5} filterCount={3} />
      </div>
    );
  }

  return <StaffReportsTable events={events} />;
}
