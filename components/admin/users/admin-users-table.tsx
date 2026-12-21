'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  Building2,
  CheckCircle2,
  Hash,
  Lock,
  LockOpen,
  Mail,
  Phone,
  RefreshCw,
  Shield,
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
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useServerTableFetch } from '@/hooks/use-server-table-fetch';
import { ROLE_DISPLAY } from '@/lib/constants';
import {
  getMultiFilterValues,
  getSingleFilterValue,
} from '@/lib/data-table-filter-helpers';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { usersService } from '@/services/users.service';
import type { AuthUser, GetUsersParams, UserRole } from '@/types/auth';

export function AdminUsersTable() {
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
        accessorKey: 'role',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: ({ row }) => {
          const role = row.original.role;
          const display = ROLE_DISPLAY[role];
          return (
            <Badge variant="outline" className={display.className}>
              {role === 'ORGANIZER' ? (
                <Building2 className="size-3" />
              ) : (
                <User className="size-3" />
              )}
              {display.label}
            </Badge>
          );
        },
        meta: {
          label: 'Vai trò',
          variant: 'select',
          icon: Shield,
          options: [
            { label: 'Khách hàng', value: 'CUSTOMER', icon: User },
            { label: 'Nhà tổ chức', value: 'ORGANIZER', icon: Building2 },
          ],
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
        const roleValues = getMultiFilterValues(columnFilters, 'role') as
          | UserRole[]
          | undefined;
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
            role: roleValues?.length ? roleValues : undefined,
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
      fetcher: (params) => usersService.getUsers(params),
      errorMessage: 'Không thể tải danh sách người dùng',
    });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Quản lý Người dùng
          </h1>
          <p className="text-sm text-muted-foreground">
            {total !== null
              ? `Tổng cộng ${total} tài khoản khách hàng và nhà tổ chức.`
              : 'Danh sách tài khoản khách hàng và nhà tổ chức trên sàn.'}
          </p>
        </div>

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
        <DataTableSkeleton columnCount={7} rowCount={6} filterCount={5} />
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
        onSuccess={refetch}
      />
    </div>
  );
}
