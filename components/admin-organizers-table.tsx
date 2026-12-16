'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  Building2,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Eye,
  Globe,
  Hash,
  Loader2,
  Lock,
  LockOpen,
  Mail,
  MessageSquareX,
  Phone,
  RefreshCw,
  User,
  X,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useDataTable } from '@/hooks/use-data-table';
import { SessionExpiredError } from '@/lib/api';
import { getSingleFilterValue } from '@/lib/data-table-filter-helpers';
import type { DataTableFeatures } from '@/lib/data-table-features';
import { formatDateTime } from '@/lib/format';
import { usersService } from '@/services/users.service';
import type { AuthUser, GetUsersParams } from '@/types/auth';

type OrganizerTabStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

interface ApprovalActionState {
  user: AuthUser;
  approved: boolean;
}

const SEARCH_DEBOUNCE_MS = 300;

const ORGANIZER_TABS: readonly {
  value: OrganizerTabStatus;
  label: string;
  description: string;
}[] = [
  {
    value: 'PENDING',
    label: 'Chờ duyệt',
    description: 'Danh sách hồ sơ đăng ký trở thành Nhà tổ chức đang chờ duyệt.',
  },
  {
    value: 'APPROVED',
    label: 'Đang hoạt động',
    description: 'Danh sách Nhà tổ chức đã được phê duyệt trên sàn.',
  },
  {
    value: 'REJECTED',
    label: 'Đã từ chối',
    description: 'Danh sách hồ sơ đăng ký Nhà tổ chức đã bị từ chối.',
  },
];

function isExternalUrl(value: string): boolean {
  return /^https?:\/\//i.test(value.trim());
}

function PendingStatusBadge() {
  return (
    <Badge
      variant="outline"
      className="border-amber-200 bg-amber-50 text-amber-700"
    >
      <Clock3 className="size-3" />
      Chờ duyệt
    </Badge>
  );
}

function RejectedStatusBadge() {
  return (
    <Badge variant="destructive">
      <XCircle className="size-3" />
      Đã từ chối
    </Badge>
  );
}

function OrganizerDetailDialog({
  user,
  mode,
  onClose,
  onToggleStatus,
  onApprovalAction,
}: {
  user: AuthUser | null;
  mode: OrganizerTabStatus;
  onClose: () => void;
  onToggleStatus: (target: AuthUser) => void;
  onApprovalAction: (target: AuthUser, approved: boolean) => void;
}) {
  const [loadedState, setLoadedState] = React.useState<{
    id: number;
    user: AuthUser;
  } | null>(null);
  const [settledId, setSettledId] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!user) return;

    let ignore = false;

    async function loadDetail(userId: number) {
      try {
        const data = await usersService.getUserById(userId);
        if (!ignore) {
          setLoadedState({ id: userId, user: data });
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải chi tiết nhà tổ chức',
        );
      } finally {
        if (!ignore) {
          setSettledId(userId);
        }
      }
    }

    void loadDetail(user.id);

    return () => {
      ignore = true;
    };
  }, [user]);

  const detail =
    user && loadedState?.id === user.id ? loadedState.user : user;
  const loading = user !== null && settledId !== user.id;
  const isActive = detail?.isActive ?? true;
  const bio = detail?.organizationBio?.trim();

  return (
    <Dialog
      open={user !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Chi tiết Nhà tổ chức
            {loading ? (
              <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
            ) : null}
          </DialogTitle>
          <DialogDescription>
            {mode === 'PENDING'
              ? 'Kiểm tra đầy đủ thông tin hồ sơ trước khi phê duyệt hoặc từ chối.'
              : 'Thông tin đầy đủ hồ sơ đối tác và trạng thái hoạt động.'}
          </DialogDescription>
        </DialogHeader>

        {detail ? (
          <div className="grid gap-4 py-1 text-sm sm:grid-cols-2">
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Hash className="size-3.5" />
                Mã số
              </p>
              <p className="font-mono font-medium">#{detail.id}</p>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <User className="size-3.5" />
                Người đại diện
              </p>
              <p className="font-medium">{detail.fullName}</p>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Mail className="size-3.5" />
                Email
              </p>
              <a
                href={`mailto:${detail.email}`}
                className="block truncate font-medium text-primary underline-offset-4 hover:underline"
                title={detail.email}
              >
                {detail.email}
              </a>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Phone className="size-3.5" />
                SĐT liên hệ
              </p>
              {detail.phone ? (
                <a
                  href={`tel:${detail.phone}`}
                  className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
                >
                  {detail.phone}
                </a>
              ) : (
                <p className="text-muted-foreground">Chưa cập nhật</p>
              )}
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Building2 className="size-3.5" />
                Tên tổ chức
              </p>
              <p className="font-medium">
                {detail.organizationName || 'Chưa cập nhật'}
              </p>
            </div>

            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <CalendarDays className="size-3.5" />
                Ngày tạo tài khoản
              </p>
              <p className="font-medium">{formatDateTime(detail.createdAt)}</p>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Globe className="size-3.5" />
                  Giới thiệu / Fanpage
                </p>
                {bio && isExternalUrl(bio) ? (
                  <a
                    href={bio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary underline-offset-4 hover:underline"
                  >
                    Mở liên kết
                    <ExternalLink className="size-3 shrink-0" />
                  </a>
                ) : null}
              </div>
              <Textarea
                readOnly
                value={bio || 'Chưa cập nhật'}
                rows={4}
                aria-label="Giới thiệu / Fanpage"
                className="[field-sizing:fixed] min-h-24 max-h-60 resize-y overflow-y-auto bg-muted/40"
              />
            </div>

            <div className="space-y-1 sm:col-span-2">
              <p className="text-xs text-muted-foreground">
                {mode === 'APPROVED' ? 'Hoạt động' : 'Trạng thái hồ sơ'}
              </p>
              <div>
                {mode === 'PENDING' ? (
                  <PendingStatusBadge />
                ) : mode === 'REJECTED' ? (
                  <RejectedStatusBadge />
                ) : (
                  <UserStatusBadge isActive={isActive} />
                )}
              </div>
            </div>

            {mode === 'REJECTED' ? (
              <div className="space-y-1.5 sm:col-span-2">
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MessageSquareX className="size-3.5" />
                  Lý do từ chối
                </p>
                <Textarea
                  readOnly
                  value={detail.organizerRejectionReason?.trim() || 'Không có lý do'}
                  rows={3}
                  aria-label="Lý do từ chối"
                  className="[field-sizing:fixed] min-h-20 max-h-48 resize-y overflow-y-auto bg-muted/40"
                />
              </div>
            ) : null}
          </div>
        ) : null}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            Đóng
          </Button>
          {detail && mode === 'PENDING' ? (
            <>
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  onClose();
                  onApprovalAction(detail, false);
                }}
              >
                <X className="size-4" />
                Từ chối
              </Button>
              <Button
                type="button"
                onClick={() => {
                  onClose();
                  onApprovalAction(detail, true);
                }}
              >
                <Check className="size-4" />
                Phê duyệt
              </Button>
            </>
          ) : null}
          {detail && mode === 'APPROVED' ? (
            <Button
              type="button"
              variant={isActive ? 'destructive' : 'default'}
              onClick={() => {
                onClose();
                onToggleStatus(detail);
              }}
            >
              {isActive ? (
                <>
                  <Lock className="size-4" />
                  Khóa tài khoản
                </>
              ) : (
                <>
                  <LockOpen className="size-4" />
                  Mở khóa tài khoản
                </>
              )}
            </Button>
          ) : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OrganizerApprovalDialog({
  action,
  onClose,
  onSuccess,
}: {
  action: ApprovalActionState | null;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
}) {
  const [rejectionReason, setRejectionReason] = React.useState('');
  const [reasonError, setReasonError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const isApprove = action?.approved ?? true;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!action) return;

    const trimmedReason = rejectionReason.trim();
    if (!action.approved && !trimmedReason) {
      setReasonError('Vui lòng nhập lý do từ chối');
      return;
    }

    setSubmitting(true);
    try {
      const response = await usersService.approveOrganizer(action.user.id, {
        approved: action.approved,
        ...(action.approved ? {} : { rejectionReason: trimmedReason }),
      });
      toast.success(response.message);
      onClose();
      await onSuccess();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể xử lý hồ sơ nhà tổ chức',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog
      open={action !== null}
      onOpenChange={(open) => {
        if (!open && !submitting) {
          onClose();
        }
      }}
    >
      <DialogContent showCloseButton={!submitting}>
        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
          <DialogHeader>
            <DialogTitle>
              {isApprove
                ? 'Xác nhận phê duyệt Nhà tổ chức'
                : 'Từ chối hồ sơ Nhà tổ chức'}
            </DialogTitle>
            <DialogDescription>
              {isApprove ? (
                <>
                  Bạn có chắc muốn phê duyệt tổ chức{' '}
                  <span className="font-medium text-foreground">
                    {action?.user.organizationName || action?.user.fullName}
                  </span>{' '}
                  ({action?.user.email}) trở thành Nhà tổ chức?
                </>
              ) : (
                <>
                  Nhập lý do từ chối hồ sơ của{' '}
                  <span className="font-medium text-foreground">
                    {action?.user.organizationName || action?.user.fullName}
                  </span>{' '}
                  ({action?.user.email}). Người dùng sẽ xem được lý do này để
                  chỉnh sửa và gửi lại yêu cầu.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {!isApprove ? (
            <div className="space-y-2">
              <Label htmlFor="organizer-rejection-reason">
                Lý do từ chối <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="organizer-rejection-reason"
                rows={3}
                disabled={submitting}
                value={rejectionReason}
                aria-invalid={Boolean(reasonError)}
                placeholder="Ví dụ: Link Fanpage chưa hợp lệ hoặc thiếu thông tin liên hệ xác minh..."
                onChange={(event) => {
                  setRejectionReason(event.target.value);
                  if (reasonError && event.target.value.trim()) {
                    setReasonError(null);
                  }
                }}
              />
              {reasonError ? (
                <p className="text-xs text-destructive">{reasonError}</p>
              ) : null}
            </div>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={onClose}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant={isApprove ? 'default' : 'destructive'}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : isApprove ? (
                <Check className="size-4" />
              ) : (
                <X className="size-4" />
              )}
              {isApprove ? 'Phê duyệt' : 'Xác nhận từ chối'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function OrganizersTabPanel({
  status,
  description,
}: {
  status: OrganizerTabStatus;
  description: string;
}) {
  const [organizers, setOrganizers] = React.useState<AuthUser[]>([]);
  const [pageCount, setPageCount] = React.useState(-1);
  const [total, setTotal] = React.useState<number | null>(null);
  const [initialLoading, setInitialLoading] = React.useState(true);
  const [fetching, setFetching] = React.useState(false);
  const [statusTarget, setStatusTarget] = React.useState<AuthUser | null>(null);
  const [detailTarget, setDetailTarget] = React.useState<AuthUser | null>(null);
  const [approvalAction, setApprovalAction] =
    React.useState<ApprovalActionState | null>(null);

  const columns = React.useMemo<ColumnDef<DataTableFeatures, AuthUser>[]>(() => {
    const idColumn: ColumnDef<DataTableFeatures, AuthUser> = {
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
    };

    const fullNameColumn: ColumnDef<DataTableFeatures, AuthUser> = {
      accessorKey: 'fullName',
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ row }) => (
        <span className="font-medium">{row.original.fullName}</span>
      ),
      meta: {
        label: 'Người đại diện',
        placeholder: 'Tìm theo tên...',
        variant: 'text',
        icon: User,
      },
      enableColumnFilter: true,
    };

    const organizationNameColumn: ColumnDef<DataTableFeatures, AuthUser> = {
      accessorKey: 'organizationName',
      header: ({ column }) => <DataTableColumnHeader column={column} />,
      cell: ({ row }) => (
        <span className="font-medium">
          {row.original.organizationName || 'Chưa cập nhật'}
        </span>
      ),
      meta: {
        label: 'Tên tổ chức',
        placeholder: 'Tìm tên tổ chức...',
        variant: 'text',
        icon: Building2,
      },
      enableColumnFilter: true,
    };

    if (status === 'PENDING') {
      return [
        idColumn,
        fullNameColumn,
        organizationNameColumn,
        {
          accessorKey: 'organizerStatus',
          header: ({ column }) => <DataTableColumnHeader column={column} />,
          cell: () => <PendingStatusBadge />,
          meta: {
            label: 'Trạng thái',
            icon: Clock3,
          },
          enableSorting: false,
        },
        getDataTableActionsColumn({
          getAriaLabel: (row) =>
            `Xem chi tiết hồ sơ của ${row.original.organizationName || row.original.fullName}`,
          actions: ({ row }) => (
            <DropdownMenuItem onClick={() => setDetailTarget(row.original)}>
              <Eye className="size-4" />
              Xem chi tiết
            </DropdownMenuItem>
          ),
        }),
      ];
    }

    if (status === 'APPROVED') {
      return [
        idColumn,
        fullNameColumn,
        organizationNameColumn,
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
            return (
              <>
                <DropdownMenuItem onClick={() => setDetailTarget(row.original)}>
                  <Eye className="size-4" />
                  Xem chi tiết
                </DropdownMenuItem>
                {isActive ? (
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setStatusTarget(row.original)}
                  >
                    <Lock className="size-4" />
                    Khóa tài khoản
                  </DropdownMenuItem>
                ) : (
                  <DropdownMenuItem
                    onClick={() => setStatusTarget(row.original)}
                  >
                    <LockOpen className="size-4" />
                    Mở khóa tài khoản
                  </DropdownMenuItem>
                )}
              </>
            );
          },
        }),
      ];
    }

    return [
      idColumn,
      fullNameColumn,
      organizationNameColumn,
      {
        accessorKey: 'organizerStatus',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: () => <RejectedStatusBadge />,
        meta: {
          label: 'Trạng thái',
          icon: XCircle,
        },
        enableSorting: false,
      },
      getDataTableActionsColumn({
        getAriaLabel: (row) =>
          `Xem chi tiết hồ sơ bị từ chối của ${row.original.organizationName || row.original.fullName}`,
        actions: ({ row }) => (
          <DropdownMenuItem onClick={() => setDetailTarget(row.original)}>
            <Eye className="size-4" />
            Xem chi tiết
          </DropdownMenuItem>
        ),
      }),
    ];
  }, [status]);

  const { table } = useDataTable({
    mode: 'server',
    data: organizers,
    columns,
    pageCount,
    config: {
      id: `organizers_${status.toLowerCase()}`,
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
  const organizationNameParam = getSingleFilterValue(
    columnFilters,
    'organizationName',
  );
  const isActiveRaw =
    status === 'APPROVED'
      ? getSingleFilterValue(columnFilters, 'isActive')
      : undefined;
  const isActiveParam =
    isActiveRaw === 'true' ? true : isActiveRaw === 'false' ? false : undefined;

  const queryParams = React.useMemo<GetUsersParams>(
    () => ({
      page,
      perPage,
      fullName: fullNameParam,
      organizationName: organizationNameParam,
      organizerStatus: status,
      isActive: isActiveParam,
      sort: sortParam || undefined,
    }),
    [
      page,
      perPage,
      fullNameParam,
      organizationNameParam,
      status,
      isActiveParam,
      sortParam,
    ],
  );

  const textFilterKey = JSON.stringify({
    fullName: fullNameParam ?? '',
    organizationName: organizationNameParam ?? '',
  });
  const prevTextFilterKeyRef = React.useRef(textFilterKey);
  const hasMountedRef = React.useRef(false);
  const requestIdRef = React.useRef(0);

  const fetchOrganizers = React.useCallback(async (params: GetUsersParams) => {
    const requestId = ++requestIdRef.current;
    setFetching(true);

    try {
      const response = await usersService.getUsers(params);
      if (requestId !== requestIdRef.current) return;

      setOrganizers(response.data);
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
          : 'Không thể tải danh sách nhà tổ chức',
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
        void fetchOrganizers(queryParams);
      },
      shouldDebounce ? SEARCH_DEBOUNCE_MS : 0,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [fetchOrganizers, queryParams, textFilterKey]);

  const skeletonColumnCount = 5;
  const skeletonFilterCount = status === 'APPROVED' ? 3 : 2;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {total !== null ? `${description} (${total} hồ sơ)` : description}
        </p>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={initialLoading || fetching}
          onClick={() => void fetchOrganizers(queryParams)}
        >
          <RefreshCw className={`size-4 ${fetching ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      {initialLoading ? (
        <DataTableSkeleton
          columnCount={skeletonColumnCount}
          rowCount={6}
          filterCount={skeletonFilterCount}
        />
      ) : (
        <div className={fetching ? 'opacity-70 transition-opacity' : undefined}>
          <DataTable table={table}>
            <DataTableToolbar table={table} />
          </DataTable>
        </div>
      )}

      <OrganizerDetailDialog
        user={detailTarget}
        mode={status}
        onClose={() => setDetailTarget(null)}
        onToggleStatus={(target) => setStatusTarget(target)}
        onApprovalAction={(target, approved) =>
          setApprovalAction({ user: target, approved })
        }
      />

      {status === 'PENDING' ? (
        <OrganizerApprovalDialog
          key={
            approvalAction
              ? `${approvalAction.user.id}-${approvalAction.approved}`
              : 'closed'
          }
          action={approvalAction}
          onClose={() => setApprovalAction(null)}
          onSuccess={() => fetchOrganizers(queryParams)}
        />
      ) : null}

      {status === 'APPROVED' ? (
        <UserStatusDialog
          user={statusTarget}
          onClose={() => setStatusTarget(null)}
          onSuccess={() => fetchOrganizers(queryParams)}
        />
      ) : null}
    </div>
  );
}

export function AdminOrganizersTable() {
  const [activeTab, setActiveTab] =
    React.useState<OrganizerTabStatus>('PENDING');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Nhà tổ chức</h1>
        <p className="text-sm text-muted-foreground">
          Duyệt hồ sơ đăng ký đối tác và quản lý nhà tổ chức trên sàn.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (
            value === 'PENDING' ||
            value === 'APPROVED' ||
            value === 'REJECTED'
          ) {
            setActiveTab(value);
          }
        }}
      >
        <TabsList>
          <TabsTrigger value="PENDING">
            <Clock3 />
            Chờ duyệt
          </TabsTrigger>
          <TabsTrigger value="APPROVED">
            <CheckCircle2 />
            Đang hoạt động
          </TabsTrigger>
          <TabsTrigger value="REJECTED">
            <XCircle />
            Đã từ chối
          </TabsTrigger>
        </TabsList>

        {ORGANIZER_TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-4">
            {activeTab === tab.value ? (
              <OrganizersTabPanel
                status={tab.value}
                description={tab.description}
              />
            ) : null}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
