'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  CheckCircle2,
  Hash,
  Lock,
  LockOpen,
  Mail,
  Phone,
  RefreshCw,
  User,
  XCircle,
} from 'lucide-react';
import * as React from 'react';
import { DataTable } from '@/components/data-table/data-table';
import { getDataTableActionsColumn } from '@/components/data-table/data-table-actions-column';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import {
  UserStatusBadge,
  UserStatusDialog,
} from '@/components/shared/user-status-dialog';
import { Button } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { usersService } from '@/services/users.service';
import type { AuthUser, GetUsersParams } from '@/types/auth';

export function OrganizerStaffTable() {
  const [statusTarget, setStatusTarget] = React.useState<AuthUser | null>(null);

  const columns = React.useMemo<ColumnDef<DataTableFeatures, AuthUser>[]>(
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
        accessorKey: 'fullName',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="font-medium">{row.original.fullName}</span>
        ),
        meta: {
          label: 'Tên',
          placeholder: 'Tìm theo tên...',
          variant: 'text',
          icon: User,
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: 'email',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => <span>{row.original.email}</span>,
        meta: {
          label: 'Email',
          placeholder: 'Tìm theo email...',
          variant: 'text',
          icon: Mail,
        },
        enableColumnFilter: true,
      },
      {
        accessorKey: 'phone',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {row.original.phone || 'Chưa cập nhật'}
          </span>
        ),
        meta: {
          label: 'Số điện thoại',
          placeholder: 'Tìm theo SĐT...',
          variant: 'text',
          icon: Phone,
        },
        enableColumnFilter: true,
      },
      {
        id: 'isActive',
        accessorFn: (row) => String(row.isActive ?? true),
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => (
          <UserStatusBadge isActive={row.original.isActive ?? true} />
        ),
        meta: {
          label: 'Hoạt động',
          variant: 'select',
          multiple: false,
          options: [
            { label: 'Hoạt động', value: 'true', icon: CheckCircle2 },
            { label: 'Đã khóa', value: 'false', icon: XCircle },
          ],
        },
        enableColumnFilter: true,
      },
      getDataTableActionsColumn({
        getAriaLabel: (row) => `Thao tác cho ${row.original.fullName}`,
        actions: ({ row }) => {
          const isActive = row.original.isActive ?? true;
          return isActive ? (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setStatusTarget(row.original)}
            >
              <Lock className="size-4" />
              Khóa tài khoản
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={() => setStatusTarget(row.original)}>
              <LockOpen className="size-4" />
              Mở khóa tài khoản
            </DropdownMenuItem>
          );
        },
      }),
    ],
    [],
  );

  const { table, total, initialLoading, fetching, refetch } =
    useServerTableFetch<AuthUser, GetUsersParams>({
      columns,
      config: {
        id: 'organizer_staff',
      },
      initialState: {
        columnPinning: {
          start: [],
          end: ['actions'],
        },
      },
      getRowId: (row) => String(row.id),
      buildParams: ({ page, perPage, sort, columnFilters }) => {
        const fullName = getSingleFilterValue(columnFilters, 'fullName');
        const email = getSingleFilterValue(columnFilters, 'email');
        const phone = getSingleFilterValue(columnFilters, 'phone');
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
            fullName,
            email,
            phone,
            isActive,
            sort,
          },
          textFilterKey: JSON.stringify({
            fullName: fullName ?? '',
            email: email ?? '',
            phone: phone ?? '',
          }),
        };
      },
      fetcher: (params) => usersService.getMyStaff(params),
      errorMessage: 'Không thể tải danh sách nhân viên',
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {total !== null
            ? `Tổng cộng ${total} tài khoản nhân viên thuộc tổ chức.`
            : 'Danh sách nhân viên thuộc tổ chức.'}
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
        <DataTableSkeleton columnCount={6} rowCount={6} filterCount={4} />
      ) : (
        <div className={fetching ? 'opacity-70 transition-opacity' : undefined}>
          <DataTable table={table}>
            <DataTableToolbar table={table} />
          </DataTable>
        </div>
      )}

      <UserStatusDialog
        user={statusTarget}
        onClose={() => setStatusTarget(null)}
        onConfirmStatus={(userId, isActive) =>
          usersService.updateStaffStatus(userId, { isActive })
        }
        onSuccess={refetch}
      />
    </div>
  );
}
