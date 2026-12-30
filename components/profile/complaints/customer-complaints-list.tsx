'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  ArrowRight,
  Calendar,
  FolderKanban,
  MessageSquareWarning,
  RefreshCw,
  Tag,
  Ticket,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { DataTablePagination } from '@/components/data-table/data-table-pagination';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { ComplaintStatusBadge } from '@/components/shared/complaint-shared';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import { categoriesService } from '@/services/categories.service';
import { complaintsService } from '@/services/complaints.service';
import type { Category } from '@/types/category';
import type {
  CustomerComplaintEventItem,
  GetCustomerComplaintsParams,
} from '@/types/complaint';

const COMPLAINT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

function CustomerComplaintsTable({ categories }: { categories: Category[] }) {
  const categoryOptions = React.useMemo(
    () =>
      categories.map((item) => ({
        label: item.name,
        value: String(item.id),
      })),
    [categories],
  );

  const columns = React.useMemo<
    ColumnDef<DataTableFeatures, CustomerComplaintEventItem>[]
  >(
    () => [
      {
        id: 'title',
        accessorFn: (row) => row.event?.title ?? `Sự kiện #${row.eventId}`,
        meta: {
          label: 'Sự kiện',
          placeholder: 'Tìm tên sự kiện, địa điểm...',
          variant: 'text',
          icon: Calendar,
        },
        enableColumnFilter: true,
        enableSorting: false,
        enableHiding: false,
      },
      {
        id: 'categoryId',
        accessorFn: (row) =>
          row.event?.categoryId ? String(row.event.categoryId) : '',
        meta: {
          label: 'Danh mục',
          variant: 'select',
          multiple: false,
          icon: FolderKanban,
          options: categoryOptions,
        },
        enableColumnFilter: categoryOptions.length > 0,
        enableSorting: false,
        enableHiding: false,
      },
    ],
    [categoryOptions],
  );

  const { table, data, initialLoading, fetching, refetch } =
    useServerTableFetch<CustomerComplaintEventItem, GetCustomerComplaintsParams>({
      columns,
      config: {
        id: 'customer-complaints',
        defaultSorting: [],
        defaultPageSize: DEFAULT_PAGE_SIZE,
        pageSizeOptions: COMPLAINT_PAGE_SIZE_OPTIONS,
      },
      getRowId: (row) => String(row.eventId),
      buildParams: ({ page, perPage, columnFilters }) => {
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
            categoryId,
            search,
          },
          textFilterKey: JSON.stringify({
            search: search ?? '',
          }),
        };
      },
      fetcher: (params) => complaintsService.getMyComplaintEvents(params),
      errorMessage: 'Không thể tải danh sách sự kiện khiếu nại',
    });

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <MessageSquareWarning className="size-5 text-primary" />
          Khiếu nại sự kiện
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
        <DataTableSkeleton columnCount={4} rowCount={4} filterCount={2} />
      ) : (
        <div className="min-w-0 space-y-4">
          <DataTableToolbar table={table} showViewOptions={false} />

          {data.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center gap-2 py-12 text-center">
                <MessageSquareWarning className="size-9 text-muted-foreground/60" />
                <p className="text-sm font-medium text-muted-foreground">
                  Không có sự kiện nào phù hợp.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div
              className={
                fetching
                  ? 'space-y-2.5 opacity-70 transition-opacity'
                  : 'space-y-2.5'
              }
            >
              {data.map((item) => {
                const event = item.event;
                const complaint = item.complaint;
                const hasComplaint = item.hasComplaint;
                const title = event?.title ?? `Sự kiện #${item.eventId}`;

                return (
                  <Card
                    key={item.eventId}
                    size="sm"
                    className="overflow-hidden transition-shadow hover:shadow-md"
                  >
                    <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="aspect-video w-full shrink-0 overflow-hidden rounded-md bg-muted/30 sm:h-16 sm:w-28">
                        <FallbackImage
                          src={event?.bannerUrl ?? null}
                          alt={title}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {event?.category ? (
                              <Badge variant="outline">
                                <Tag className="size-3 shrink-0" />
                                {event.category.name}
                              </Badge>
                            ) : null}

                            {complaint ? (
                              <ComplaintStatusBadge
                                status={complaint.status}
                                pendingLabel="Đã khiếu nại"
                              />
                            ) : (
                              <Badge
                                variant={
                                  item.canSubmitComplaint === false
                                    ? 'outline'
                                    : 'secondary'
                                }
                              >
                                {item.canSubmitComplaint === false
                                  ? 'Đã đóng khiếu nại'
                                  : 'Chưa khiếu nại'}
                              </Badge>
                            )}
                          </div>

                          <h2 className="line-clamp-1 text-sm font-semibold text-foreground">
                            {title}
                          </h2>
                        </div>

                        <div className="shrink-0 space-y-1 text-xs text-muted-foreground lg:w-48 lg:border-l lg:border-border/60 lg:pl-4">
                          <p className="flex items-center gap-1.5 font-medium text-foreground/80">
                            <Ticket className="size-3.5 shrink-0 text-primary" />
                            <span>{item.usedTicketsCount} vé đã check-in</span>
                          </p>
                          {item.usedTiers.length > 0 ? (
                            <p
                              className="truncate"
                              title={item.usedTiers
                                .map((t) => t.name)
                                .join(', ')}
                            >
                              {item.usedTiers.map((t) => t.name).join(', ')}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center">
                        <Link
                          href={`/profile/complaints/${item.eventId}`}
                          className={buttonVariants({
                            variant:
                              hasComplaint || item.canSubmitComplaint === false
                                ? 'outline'
                                : 'default',
                            size: 'sm',
                            className: 'w-full sm:w-auto',
                          })}
                        >
                          {hasComplaint || item.canSubmitComplaint === false
                            ? 'Xem chi tiết'
                            : 'Gửi khiếu nại'}
                          <ArrowRight className="size-4" />
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          <DataTablePagination table={table} />
        </div>
      )}
    </div>
  );
}

export function CustomerComplaintsList() {
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const list = await categoriesService.getPublicCategories();
        if (!ignore) {
          setCategories(list.filter((cat) => cat.isActive));
        }
      } catch {
        // Vẫn hiển thị danh sách ngay cả khi tải danh mục thất bại
      } finally {
        if (!ignore) {
          setReady(true);
        }
      }
    }

    void loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  if (!ready) {
    return <DataTableSkeleton columnCount={4} rowCount={4} filterCount={2} />;
  }

  return <CustomerComplaintsTable categories={categories} />;
}
