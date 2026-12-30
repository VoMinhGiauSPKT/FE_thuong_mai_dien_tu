'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  Building2,
  Calendar,
  CalendarDays,
  Eye,
  FolderKanban,
  Hash,
  RefreshCw,
  Wallet,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-table/data-table';
import { getDataTableActionsColumn } from '@/components/data-table/data-table-actions-column';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { EventPhaseBadge } from '@/components/shared/event-phase-badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { SessionExpiredError } from '@/lib/api';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { formatDateTime } from '@/lib/format';
import { categoriesService } from '@/services/categories.service';
import { eventsService } from '@/services/events.service';
import type { Category } from '@/types/category';
import type {
  AdminEventTabKey,
  EventItem,
  EventPhase,
  EventStatus,
  GetAdminEventsParams,
} from '@/types/event';

function mapTabToQuery(tab: AdminEventTabKey): {
  status: EventStatus | EventStatus[];
  phase?: EventPhase;
} {
  switch (tab) {
    case 'ACTIVE':
      return { status: 'PUBLISHED', phase: 'ACTIVE' };
    case 'FINISHED':
      return { status: ['PUBLISHED', 'COMPLETED'], phase: 'FINISHED' };
    case 'REJECTED':
      return { status: 'REJECTED' };
    case 'PENDING_APPROVAL':
    default:
      return { status: 'PENDING_APPROVAL' };
  }
}

export function AdminEventsTable({
  tab,
  description,
}: {
  tab: AdminEventTabKey;
  description: string;
}) {
  const router = useRouter();
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [nowMs, setNowMs] = React.useState(0);
  const showPhaseColumn = tab === 'ACTIVE' || tab === 'FINISHED';

  React.useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const res = await categoriesService.getAdminCategories({ perPage: 100 });
        if (!ignore) {
          setCategories(res.data);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error ? err.message : 'Không thể tải danh mục sự kiện',
        );
      }
    }

    void loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  const categoryOptions = React.useMemo(
    () =>
      categories.map((item) => ({
        label: item.name,
        value: String(item.id),
      })),
    [categories],
  );

  const columns = React.useMemo<ColumnDef<DataTableFeatures, EventItem>[]>(
    () => [
      {
        accessorKey: 'id',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="font-mono text-muted-foreground">
            #{row.original.id}
          </span>
        ),
        meta: {
          label: 'Mã số',
          icon: Hash,
        },
        enableHiding: false,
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
          placeholder: 'Tìm tên sự kiện, địa điểm...',
          variant: 'text',
          icon: Calendar,
        },
        enableColumnFilter: true,
      },
      {
        id: 'categoryId',
        accessorFn: (row) => String(row.categoryId),
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {row.original.category?.name || `#${row.original.categoryId}`}
          </span>
        ),
        meta: {
          label: 'Danh mục',
          variant: 'select',
          multiple: false,
          icon: FolderKanban,
          options: categoryOptions,
        },
        enableColumnFilter: categoryOptions.length > 0,
        enableSorting: false,
      },
      {
        id: 'organizer',
        accessorFn: (row) =>
          row.organizer?.organizationName || row.organizer?.fullName || '',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="block max-w-44 truncate text-sm">
            {row.original.organizer?.organizationName ||
              row.original.organizer?.fullName ||
              `#${row.original.organizerId}`}
          </span>
        ),
        meta: {
          label: 'Nhà tổ chức',
          icon: Building2,
        },
        enableSorting: false,
      },
      {
        accessorKey: tab === 'FINISHED' ? 'endTime' : 'startTime',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {formatDateTime(
              tab === 'FINISHED'
                ? row.original.endTime
                : row.original.startTime,
            )}
          </span>
        ),
        meta: {
          label:
            tab === 'FINISHED' ? 'Thời gian kết thúc' : 'Thời gian bắt đầu',
          icon: CalendarDays,
        },
      },
      ...(showPhaseColumn
        ? [
            {
              id: 'phase',
              accessorFn: (row: EventItem) => row.endTime,
              header: ({ column }) => (
                <DataTableColumnHeader column={column} />
              ),
              cell: ({ row }) =>
                nowMs > 0 ? (
                  <EventPhaseBadge
                    startTime={row.original.startTime}
                    endTime={row.original.endTime}
                    nowMs={nowMs}
                  />
                ) : null,
              meta: {
                label: 'Giai đoạn',
              },
              enableSorting: false,
            } satisfies ColumnDef<DataTableFeatures, EventItem>,
          ]
        : []),
      getDataTableActionsColumn({
        getAriaLabel: (row) => `Thao tác cho ${row.original.title}`,
        actions: ({ row }) => (
          <DropdownMenuItem
            onClick={() => router.push(`/admin/events/${row.original.id}`)}
          >
            <Eye className="size-4" />
            Xem chi tiết
          </DropdownMenuItem>
        ),
      }),
    ],
    [categoryOptions, nowMs, router, showPhaseColumn, tab],
  );

  const { table, total, initialLoading, fetching, refetch } =
    useServerTableFetch<EventItem, GetAdminEventsParams>({
      columns,
      config: {
        id: `admin-events-${tab.toLowerCase()}`,
      },
      initialState: {
        columnPinning: {
          start: [],
          end: ['actions'],
        },
      },
      getRowId: (row) => String(row.id),
      buildParams: ({ page, perPage, sort, columnFilters }) => {
        const search = getSingleFilterValue(columnFilters, 'title');
        const categoryIdRaw = getSingleFilterValue(columnFilters, 'categoryId');
        const parsedCategoryId = categoryIdRaw
          ? Number(categoryIdRaw)
          : undefined;
        const categoryId =
          parsedCategoryId && Number.isInteger(parsedCategoryId)
            ? parsedCategoryId
            : undefined;
        const mapped = mapTabToQuery(tab);

        return {
          queryParams: {
            page,
            perPage,
            status: mapped.status,
            phase: mapped.phase,
            search,
            categoryId,
            sort,
          },
          textFilterKey: JSON.stringify({
            tab,
            search: search ?? '',
          }),
        };
      },
      fetcher: async (params) => {
        const res = await eventsService.getAdminEvents(params);
        setNowMs(Date.now());
        return res;
      },
      errorMessage: 'Không thể tải danh sách sự kiện',
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {description}
          {total !== null ? ` (${total} sự kiện)` : ''}
        </p>

        <div className="flex items-center gap-2">
          {tab === 'FINISHED' ? (
            <Link
              href="/admin/payouts"
              className={buttonVariants({ variant: 'default', size: 'sm' })}
            >
              <Wallet className="size-4" />
              Mở trang Giải ngân
            </Link>
          ) : null}

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={initialLoading || fetching}
            onClick={() => {
              setNowMs(Date.now());
              void refetch();
            }}
          >
            <RefreshCw className={`size-4 ${fetching ? 'animate-spin' : ''}`} />
            Làm mới
          </Button>
        </div>
      </div>

      {initialLoading ? (
        <DataTableSkeleton
          columnCount={showPhaseColumn ? 7 : 6}
          rowCount={6}
          filterCount={2}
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
