'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  CheckCircle2,
  Hash,
  Loader2,
  Lock,
  LockOpen,
  Mail,
  Phone,
  RefreshCw,
  User,
  UserPlus,
  Users,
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
import { Button } from '@/components/ui/button';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDataTable } from '@/hooks/use-data-table';
import { SessionExpiredError } from '@/lib/api';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { usersService } from '@/services/users.service';
import type { AuthUser, GetUsersParams } from '@/types/auth';

type StaffTabKey = 'create' | 'list';

const SEARCH_DEBOUNCE_MS = 300;

function CreateStaffForm({ onCreated }: { onCreated: () => void }) {
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      await usersService.createStaff({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
      });
      toast.success('Đăng ký tài khoản nhân viên thành công');
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      onCreated();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể tạo tài khoản nhân viên',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-lg rounded-xl border border-border bg-card p-6">
      <div className="mb-6 space-y-1">
        <h2 className="text-lg font-semibold">Đăng ký tài khoản nhân viên</h2>
        <p className="text-sm text-muted-foreground">
          Tạo tài khoản nhân viên để hỗ trợ check-in và vận hành sự kiện của tổ
          chức.
        </p>
      </div>

      <form onSubmit={(event) => void handleSubmit(event)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="staff-fullName">Họ và tên</FieldLabel>
            <Input
              id="staff-fullName"
              type="text"
              placeholder="Nguyễn Văn B"
              value={fullName}
              disabled={submitting}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="staff-email">Email</FieldLabel>
            <Input
              id="staff-email"
              type="email"
              placeholder="staff@example.com"
              value={email}
              disabled={submitting}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="staff-phone">Số điện thoại</FieldLabel>
            <Input
              id="staff-phone"
              type="tel"
              placeholder="0901234567"
              value={phone}
              disabled={submitting}
              onChange={(event) => setPhone(event.target.value)}
            />
            <FieldDescription>
              Không bắt buộc, dùng để liên hệ khi check-in sự kiện.
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="staff-password">Mật khẩu</FieldLabel>
            <Input
              id="staff-password"
              type="password"
              placeholder="Tối thiểu 6 ký tự"
              minLength={6}
              value={password}
              disabled={submitting}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </Field>

          <Field>
            <Button type="submit" disabled={submitting} className="w-fit gap-2">
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <UserPlus className="size-4" />
              )}
              {submitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản nhân viên'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </div>
  );
}

function OrganizerStaffTable() {
  const [staffList, setStaffList] = React.useState<AuthUser[]>([]);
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
    data: staffList,
    columns,
    pageCount,
    config: {
      id: 'organizer_staff',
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
      isActive: isActiveParam,
      sort: sortParam || undefined,
    }),
    [
      page,
      perPage,
      fullNameParam,
      emailParam,
      phoneParam,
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

  const fetchStaff = React.useCallback(async (params: GetUsersParams) => {
    const requestId = ++requestIdRef.current;
    setFetching(true);

    try {
      const response = await usersService.getMyStaff(params);
      if (requestId !== requestIdRef.current) return;

      setStaffList(response.data);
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
          : 'Không thể tải danh sách nhân viên',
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
        void fetchStaff(queryParams);
      },
      shouldDebounce ? SEARCH_DEBOUNCE_MS : 0,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [fetchStaff, queryParams, textFilterKey]);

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
          onClick={() => void fetchStaff(queryParams)}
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
        onSuccess={() => fetchStaff(queryParams)}
      />
    </div>
  );
}

export function OrganizerStaffWorkspace() {
  const [activeTab, setActiveTab] = React.useState<StaffTabKey>('create');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">
          Quản lý Nhân viên
        </h1>
        <p className="text-sm text-muted-foreground">
          Tạo tài khoản và quản lý trạng thái hoạt động của nhân viên.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === 'create' || value === 'list') {
            setActiveTab(value);
          }
        }}
      >
        <TabsList>
          <TabsTrigger value="create">
            <UserPlus />
            Tạo nhân viên
          </TabsTrigger>
          <TabsTrigger value="list">
            <Users />
            Danh sách nhân viên
          </TabsTrigger>
        </TabsList>

        <TabsContent value="create" className="mt-4">
          {activeTab === 'create' ? (
            <CreateStaffForm onCreated={() => setActiveTab('list')} />
          ) : null}
        </TabsContent>

        <TabsContent value="list" className="mt-4">
          {activeTab === 'list' ? <OrganizerStaffTable /> : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}
