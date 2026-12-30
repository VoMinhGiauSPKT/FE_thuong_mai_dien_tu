'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  Calendar,
  CalendarDays,
  ExternalLink,
  Eye,
  FolderKanban,
  Hash,
  Pencil,
  RefreshCw,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-table/data-table';
import { getDataTableActionsColumn } from '@/components/data-table/data-table-actions-column';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { EventStatusBadge } from '@/components/shared/event-status-badge';
import { Button } from '@/components/ui/button';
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
  EventItem,
  EventStatus,
  GetOrganizerEventsParams,
} from '@/types/event';

export type OrganizerEventFilterTab = 'ALL' | EventStatus;

export function OrganizerEventsTable({
  statusFilter,
  description,
}: {
  statusFilter: OrganizerEventFilterTab;
  description: string;
}) {
  const router = useRouter();
  const [categories, setCategories] = React.useState<Category[]>([]);

  React.useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const res = await categoriesService.getPublicCategories();
        if (!ignore) {
          setCategories(res);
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
          placeholder: 'Tìm tên sự kiện...',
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
        accessorKey: 'startTime',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {formatDateTime(row.original.startTime)}
          </span>
        ),
        meta: {
          label: 'Thời gian bắt đầu',
          icon: CalendarDays,
        },
      },
      {
        accessorKey: 'status',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => <EventStatusBadge status={row.original.status} />,
        meta: {
          label: 'Trạng thái',
        },
      },
      getDataTableActionsColumn({
        getAriaLabel: (row) => `Thao tác cho ${row.original.title}`,
        actions: ({ row }) => {
          const item = row.original;
          return (
            <>
              <DropdownMenuItem
                onClick={() => router.push(`/organizer/events/${item.id}`)}
              >
                <Eye className="size-4" />
                Xem chi tiết
              </DropdownMenuItem>

              {item.status === 'PENDING_APPROVAL' ||
              item.status === 'REJECTED' ? (
                <DropdownMenuItem
                  onClick={() =>
                    router.push(`/organizer/events/${item.id}/edit`)
                  }
                >
                  <Pencil className="size-4" />
                  Chỉnh sửa
                </DropdownMenuItem>
              ) : null}

              {item.status === 'PUBLISHED' ? (
                <DropdownMenuItem
                  onClick={() => router.push(`/events/${item.slug}`)}
                >
                  <ExternalLink className="size-4" />
                  Xem trang công khai
                </DropdownMenuItem>
              ) : null}
            </>
          );
        },
      }),
    ],
    [categoryOptions, router],
  );

  const { table, total, initialLoading, fetching, refetch } =
    useServerTableFetch<EventItem, GetOrganizerEventsParams>({
      columns,
      config: {
        id: `org-events-${statusFilter.toLowerCase()}`,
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

        return {
          queryParams: {
            page,
            perPage,
            status: statusFilter === 'ALL' ? undefined : statusFilter,
            search,
            categoryId,
            sort,
          },
          textFilterKey: JSON.stringify({
            statusFilter,
            search: search ?? '',
          }),
        };
      },
      fetcher: (params) => eventsService.getOrganizerEvents(params),
      errorMessage: 'Không thể tải danh sách sự kiện của bạn',
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {description}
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
        <DataTableSkeleton columnCount={6} rowCount={6} filterCount={2} />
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
