'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  CalendarDays,
  CheckCircle2,
  Eye,
  FolderKanban,
  Hash,
  PauseCircle,
  Pencil,
  PlayCircle,
  Plus,
  RefreshCw,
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
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { SessionExpiredError } from '@/lib/api';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { formatDateTime } from '@/lib/format';
import { categoriesService } from '@/services/categories.service';
import type { Category, GetAdminCategoriesParams } from '@/types/category';

export function AdminCategoriesTable() {
  const router = useRouter();
  const [togglingId, setTogglingId] = React.useState<number | null>(null);

  const handleToggleActive = React.useCallback(
    async (category: Category, refreshFn: () => Promise<void>) => {
      setTogglingId(category.id);
      try {
        const res = await categoriesService.updateCategory(category.id, {
          isActive: !category.isActive,
        });
        toast.success(res.message);
        await refreshFn();
      } catch (err) {
        if (err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể thay đổi trạng thái danh mục',
        );
      } finally {
        setTogglingId(null);
      }
    },
    [],
  );

  const refetchRef = React.useRef<() => Promise<void>>(async () => {});

  const columns = React.useMemo<ColumnDef<DataTableFeatures, Category>[]>(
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
        accessorKey: 'name',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="font-medium">{row.original.name}</span>
        ),
        meta: {
          label: 'Tên danh mục',
          placeholder: 'Tìm theo tên...',
          variant: 'text',
          icon: FolderKanban,
        },
        enableColumnFilter: true,
      },
      {
        id: 'isActive',
        accessorFn: (row) => String(row.isActive),
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) =>
          row.original.isActive ? (
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-emerald-700"
            >
              <CheckCircle2 className="size-3" />
              Hoạt động
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="border-slate-200 bg-slate-50 text-slate-600"
            >
              <PauseCircle className="size-3" />
              Tạm ngừng
            </Badge>
          ),
        meta: {
          label: 'Trạng thái',
          variant: 'select',
          multiple: false,
          options: [
            { label: 'Hoạt động', value: 'true', icon: CheckCircle2 },
            { label: 'Tạm ngừng', value: 'false', icon: PauseCircle },
          ],
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: 'createdAt',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {formatDateTime(row.original.createdAt)}
          </span>
        ),
        meta: {
          label: 'Ngày tạo',
          icon: CalendarDays,
        },
      },
      getDataTableActionsColumn({
        getAriaLabel: (row) => `Thao tác cho ${row.original.name}`,
        actions: ({ row }) => {
          const item = row.original;
          const isBusy = togglingId === item.id;
          return (
            <>
              <DropdownMenuItem
                onClick={() => router.push(`/admin/catalog/${item.id}`)}
              >
                <Eye className="size-4" />
                Xem chi tiết
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={isBusy}
                onClick={() => router.push(`/admin/catalog/${item.id}/edit`)}
              >
                <Pencil className="size-4" />
                Chỉnh sửa
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={isBusy}
                onClick={() => void handleToggleActive(item, refetchRef.current)}
              >
                {item.isActive ? (
                  <>
                    <PauseCircle className="size-4" />
                    Tạm ngừng
                  </>
                ) : (
                  <>
                    <PlayCircle className="size-4" />
                    Hoạt động lại
                  </>
                )}
              </DropdownMenuItem>
            </>
          );
        },
      }),
    ],
    [handleToggleActive, router, togglingId],
  );

  const { table, total, initialLoading, fetching, refetch } =
    useServerTableFetch<Category, GetAdminCategoriesParams>({
      columns,
      initialState: {
        columnPinning: {
          start: [],
          end: ['actions'],
        },
      },
      getRowId: (row) => String(row.id),
      buildParams: ({ page, perPage, sort, columnFilters }) => {
        const name = getSingleFilterValue(columnFilters, 'name');
        const isActiveRaw = getSingleFilterValue(columnFilters, 'isActive');
        const isActive =
          isActiveRaw === 'true'
            ? true
            : isActiveRaw === 'false'
              ? false
              : undefined;

        return {
          queryParams: {
            page,
            perPage,
            name,
            isActive,
            sort,
          },
          textFilterKey: JSON.stringify({
            name: name ?? '',
          }),
        };
      },
      fetcher: (params) => categoriesService.getAdminCategories(params),
      errorMessage: 'Không thể tải danh sách danh mục',
    });

  React.useEffect(() => {
    refetchRef.current = refetch;
  }, [refetch]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Quản lý Danh mục
          </h1>
          <p className="text-sm text-muted-foreground">
            {total !== null
              ? `Tổng cộng ${total} danh mục sự kiện trên hệ thống.`
              : 'Quản lý danh mục phân loại sự kiện trên sàn.'}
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
            href="/admin/catalog/create"
            className={buttonVariants({ size: 'sm' })}
          >
            <Plus className="size-4" />
            Thêm danh mục
          </Link>
        </div>
      </div>

      {initialLoading ? (
        <DataTableSkeleton columnCount={5} rowCount={6} filterCount={2} />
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
