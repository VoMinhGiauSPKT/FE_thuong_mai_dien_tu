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
import { toast } from 'sonner';
import {
  UserStatusBadge,
  UserStatusDialog,
} from '@/components/admin-user-status-dialog';
import { DataTable } from '@/components/data-table/data-table';
import { getDataTableActionsColumn } from '@/components/data-table/data-table-actions-column';
import { DataTableColumnHeader } from '@/components/data-table/data-table-column-header';
import { DataTableSkeleton } from '@/components/data-table/data-table-skeleton';
import { DataTableToolbar } from '@/components/data-table/data-table-toolbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { useDataTable } from '@/hooks/use-data-table';
import { SessionExpiredError } from '@/lib/api';
import {
  getMultiFilterValues,
  getSingleFilterValue,
} from '@/lib/data-table-filter-helpers';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { usersService } from '@/services/users.service';
import type { AuthUser, GetUsersParams, UserRole } from '@/types/auth';

const SEARCH_DEBOUNCE_MS = 300;

const ROLE_DISPLAY: Record<UserRole, { label: string; className: string }> = {
  CUSTOMER: {
    label: 'Khách hàng',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  ORGANIZER: {
    label: 'Nhà tổ chức',
    className: 'border-violet-200 bg-violet-50 text-violet-700',
  },
  STAFF: {
    label: 'Nhân viên',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  ADMIN: {
    label: 'Quản trị viên',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
};

export function AdminUsersTable() {
  const [users, setUsers] = React.useState<AuthUser[]>([]);
  const [pageCount, setPageCount] = React.useState(-1);
  const [total, setTotal] = React.useState<number | null>(null);
  const [initialLoading, setInitialLoading] = React.useState(true);
  const [fetching, setFetching] = React.useState(false);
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

  const { table } = useDataTable({
    mode: 'server',
    data: users,
    columns,
    pageCount,
    config: {
      defaultSorting: [{ id: 'id', desc: true }],
      defaultPageSize: 10,
      enableGlobalFilter: false,
    },
    initialState: {
      columnPinning: {
        start: [],
        end: ['actions'],
      },
    },
    getRowId: (row) => String(row.id),
  });

  const tableState = table.options.state;
  const page = (tableState?.pagination?.pageIndex ?? 0) + 1;
  const perPage = tableState?.pagination?.pageSize ?? 10;
  const sortParam = (tableState?.sorting ?? [])
    .map((item) => `${item.id}.${item.desc ? 'desc' : 'asc'}`)
    .join(',');
  const columnFilters = tableState?.columnFilters ?? [];
  const fullNameParam = getSingleFilterValue(columnFilters, 'fullName');
  const emailParam = getSingleFilterValue(columnFilters, 'email');
  const phoneParam = getSingleFilterValue(columnFilters, 'phone');
  const roleValues = getMultiFilterValues(columnFilters, 'role') as
    | UserRole[]
    | undefined;
  const roleKey = roleValues?.join(',') ?? '';
  const isActiveRaw = getSingleFilterValue(columnFilters, 'isActive');
  const isActiveParam =
    isActiveRaw === 'true' ? true : isActiveRaw === 'false' ? false : undefined;

  const queryParams = React.useMemo<GetUsersParams>(
    () => ({
      page,
      perPage,
      fullName: fullNameParam,
      email: emailParam,
      phone: phoneParam,
      role: roleKey ? (roleKey.split(',') as UserRole[]) : undefined,
      isActive: isActiveParam,
      sort: sortParam || undefined,
    }),
    [
      page,
      perPage,
      fullNameParam,
      emailParam,
      phoneParam,
      roleKey,
      isActiveParam,
      sortParam,
    ],
  );

  const textFilterKey = JSON.stringify({
    fullName: fullNameParam ?? '',
    email: emailParam ?? '',
    phone: phoneParam ?? '',
  });
  const prevTextFilterKeyRef = React.useRef(textFilterKey);
  const hasMountedRef = React.useRef(false);
  const requestIdRef = React.useRef(0);

  const fetchUsers = React.useCallback(async (params: GetUsersParams) => {
    const requestId = ++requestIdRef.current;
    setFetching(true);

    try {
      const response = await usersService.getUsers(params);
      if (requestId !== requestIdRef.current) return;

      setUsers(response.data);
      setPageCount(response.meta.pageCount);
      setTotal(response.meta.total);
    } catch (err) {
      if (
        requestId !== requestIdRef.current ||
        err instanceof SessionExpiredError
      ) {
        return;
      }
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể tải danh sách người dùng',
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setInitialLoading(false);
        setFetching(false);
      }
    }
  }, []);

  React.useEffect(() => {
    const textChanged = prevTextFilterKeyRef.current !== textFilterKey;
    prevTextFilterKeyRef.current = textFilterKey;

    const shouldDebounce = hasMountedRef.current && textChanged;
    hasMountedRef.current = true;

    const timer = window.setTimeout(
      () => {
        void fetchUsers(queryParams);
      },
      shouldDebounce ? SEARCH_DEBOUNCE_MS : 0,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [fetchUsers, queryParams, textFilterKey]);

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
          onClick={() => void fetchUsers(queryParams)}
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
        onSuccess={() => fetchUsers(queryParams)}
      />
    </div>
  );
}
