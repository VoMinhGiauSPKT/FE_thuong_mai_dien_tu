'use client';

import type { ColumnDef } from '@tanstack/react-table';
import { Copy, RefreshCw } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-table/data-table';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { VOUCHER_CODE_STATUS_DISPLAY } from '@/lib/constants';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import { formatDateTime } from '@/lib/format';
import { vouchersService } from '@/services/vouchers.service';
import type {
  GetVoucherCodesParams,
  VoucherCodeItem,
  VoucherCodeStatus,
} from '@/types/voucher';

const CODE_STATUS_OPTIONS: { label: string; value: VoucherCodeStatus }[] = [
  { label: 'Chưa dùng', value: 'AVAILABLE' },
  { label: 'Đang giữ chỗ', value: 'RESERVED' },
  { label: 'Đã sử dụng', value: 'USED' },
];

interface VoucherCodesTableProps {
  mode: 'admin' | 'organizer';
  voucherId: number;
}

export function VoucherCodesTable({ mode, voucherId }: VoucherCodesTableProps) {
  const [copyingBatch, setCopyingBatch] = React.useState(false);

  const handleCopyCode = React.useCallback(async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Đã sao chép mã ${code}`);
    } catch {
      toast.error('Không thể sao chép mã');
    }
  }, []);

  async function handleCopyAvailableCodes() {
    if (copyingBatch) return;
    setCopyingBatch(true);
    try {
      const fetcher =
        mode === 'admin'
          ? vouchersService.getAdminVoucherCodes
          : vouchersService.getOrganizerVoucherCodes;
      const res = await fetcher(voucherId, {
        status: 'AVAILABLE',
        page: 1,
        perPage: 100,
      });
      if (res.data.length === 0) {
        toast.info('Không còn mã chưa dùng để sao chép');
        return;
      }
      await navigator.clipboard.writeText(
        res.data.map((item) => item.code).join('\n'),
      );
      toast.success(`Đã sao chép ${res.data.length} mã chưa dùng`);
    } catch {
      toast.error('Không thể sao chép danh sách mã');
    } finally {
      setCopyingBatch(false);
    }
  }

  const columns = React.useMemo<ColumnDef<DataTableFeatures, VoucherCodeItem>[]>(
    () => [
      {
        accessorKey: 'code',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span className="font-mono text-sm font-semibold text-foreground">
              {row.original.code}
            </span>
            <button
              type="button"
              aria-label={`Sao chép ${row.original.code}`}
              onClick={() => void handleCopyCode(row.original.code)}
              className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Copy className="size-3.5" />
            </button>
          </div>
        ),
        meta: {
          label: 'Mã phát hành',
          placeholder: 'Tìm mã, email hoặc mã đơn...',
          variant: 'text',
        },
        enableColumnFilter: true,
        enableHiding: false,
      },
      {
        accessorKey: 'status',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => {
          const cfg = VOUCHER_CODE_STATUS_DISPLAY[row.original.status];
          return (
            <Badge variant="outline" className={cfg.className}>
              {cfg.label}
            </Badge>
          );
        },
        meta: {
          label: 'Trạng thái',
          variant: 'select',
          multiple: false,
          options: CODE_STATUS_OPTIONS,
        },
        enableColumnFilter: true,
        enableSorting: false,
      },
      {
        id: 'user',
        accessorFn: (row) => row.user?.email ?? '',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) =>
          row.original.user ? (
            <div className="text-xs">
              <p className="font-medium text-foreground">
                {row.original.user.fullName}
              </p>
              <p className="text-muted-foreground">{row.original.user.email}</p>
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
        meta: { label: 'Tài khoản dùng' },
        enableSorting: false,
      },
      {
        id: 'orderCode',
        accessorFn: (row) => row.order?.orderCode ?? '',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) =>
          row.original.order ? (
            <span className="font-mono text-xs text-foreground">
              {row.original.order.orderCode}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
        meta: { label: 'Mã đơn' },
        enableSorting: false,
      },
      {
        accessorKey: 'usedAt',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {row.original.usedAt
              ? formatDateTime(row.original.usedAt)
              : row.original.reservedAt
                ? `Giữ lúc ${formatDateTime(row.original.reservedAt)}`
                : '—'}
          </span>
        ),
        meta: { label: 'Thời gian dùng' },
      },
    ],
    [handleCopyCode],
  );

  const { table, total, initialLoading, fetching, refetch } =
    useServerTableFetch<VoucherCodeItem, GetVoucherCodesParams>({
      columns,
      config: { id: `${mode}-voucher-codes-${voucherId}` },
      getRowId: (row) => String(row.id),
      buildParams: ({ page, perPage, sort, columnFilters }) => {
        const search = getSingleFilterValue(columnFilters, 'code');
        const status = getSingleFilterValue(columnFilters, 'status') as
          | VoucherCodeStatus
          | undefined;

        return {
          queryParams: { page, perPage, search, status, sort },
          textFilterKey: JSON.stringify({
            voucherId,
            search: search ?? '',
            status: status ?? '',
          }),
        };
      },
      fetcher: (params) =>
        mode === 'admin'
          ? vouchersService.getAdminVoucherCodes(voucherId, params)
          : vouchersService.getOrganizerVoucherCodes(voucherId, params),
      errorMessage: 'Không thể tải danh sách mã phát hành',
    });

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b">
        <div>
          <CardTitle className="text-base">
            Danh sách mã phát hành{total !== null ? ` (${total} mã)` : ''}
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Mỗi mã chỉ áp dụng cho duy nhất 1 tài khoản.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={copyingBatch}
            onClick={() => void handleCopyAvailableCodes()}
          >
            <Copy className="size-3.5" />
            Sao chép mã chưa dùng
          </Button>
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
      </CardHeader>

      <CardContent className="pt-4">
        {initialLoading ? (
          <DataTableSkeleton columnCount={5} rowCount={5} filterCount={2} />
        ) : (
          <div className={fetching ? 'opacity-70 transition-opacity' : undefined}>
            <DataTable table={table}>
              <DataTableToolbar table={table} />
            </DataTable>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
