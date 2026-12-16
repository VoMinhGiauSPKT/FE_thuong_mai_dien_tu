'use client';

import type { ColumnDef } from '@tanstack/react-table';
import {
  Building2,
  CheckCircle2,
  Clock3,
  Eye,
  Hash,
  Lock,
  LockOpen,
  RefreshCw,
  User,
  XCircle,
} from 'lucide-react';
import * as React from 'react';
import {
  type ApprovalActionState,
  OrganizerApprovalDialog,
} from '@/components/admin/organizers/organizer-approval-dialog';
import { OrganizerDetailDialog } from '@/components/admin/organizers/organizer-detail-dialog';
import {
  type OrganizerTabStatus,
  PendingStatusBadge,
  RejectedStatusBadge,
} from '@/components/admin/organizers/organizer-status-badges';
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

export function OrganizersTabPanel({
  status,
  description,
}: {
  status: OrganizerTabStatus;
  description: string;
}) {
  const [statusTarget, setStatusTarget] = React.useState<AuthUser | null>(null);
  const [detailTarget, setDetailTarget] = React.useState<AuthUser | null>(null);
  const [approvalAction, setApprovalAction] =
    React.useState<ApprovalActionState | null>(null);

  const columns = React.useMemo<ColumnDef<DataTableFeatures, AuthUser>[]>(() => {
    const baseColumns: ColumnDef<DataTableFeatures, AuthUser>[] = [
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
          label: 'Người đại diện',
          placeholder: 'Tìm theo tên...',
          variant: 'text',
          icon: User,
        },
        enableColumnFilter: true,
      },
      {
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
      },
    ];

    if (status === 'APPROVED') {
      baseColumns.push(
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
      );
      return baseColumns;
    }

    const isPending = status === 'PENDING';
    baseColumns.push(
      {
        accessorKey: 'organizerStatus',
        header: ({ column }) => <DataTableColumnHeader column={column} />,
        cell: () =>
          isPending ? <PendingStatusBadge /> : <RejectedStatusBadge />,
        meta: {
          label: 'Trạng thái',
          icon: isPending ? Clock3 : XCircle,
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
    );

    return baseColumns;
  }, [status]);

  const { table, total, initialLoading, fetching, refetch } =
    useServerTableFetch<AuthUser, GetUsersParams>({
      columns,
      config: {
        id: `organizers_${status.toLowerCase()}`,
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
        const organizationName = getSingleFilterValue(
          columnFilters,
          'organizationName',
        );
        const isActiveRaw =
          status === 'APPROVED'
            ? getSingleFilterValue(columnFilters, 'isActive')
            : undefined;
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
            organizationName,
            organizerStatus: status,
            isActive,
            sort,
          },
          textFilterKey: JSON.stringify({
            fullName: fullName ?? '',
            organizationName: organizationName ?? '',
          }),
        };
      },
      fetcher: (params) => usersService.getUsers(params),
      errorMessage: 'Không thể tải danh sách nhà tổ chức',
    });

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
          onClick={() => void refetch()}
        >
          <RefreshCw className={`size-4 ${fetching ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      {initialLoading ? (
        <DataTableSkeleton
          columnCount={5}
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
          onSuccess={refetch}
        />
      ) : null}

      {status === 'APPROVED' ? (
        <UserStatusDialog
          user={statusTarget}
          onClose={() => setStatusTarget(null)}
          onSuccess={refetch}
        />
      ) : null}
    </div>
  );
}
