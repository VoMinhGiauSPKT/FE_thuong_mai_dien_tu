'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import {
  AdminVouchersTable,
  type AdminVoucherTabKey,
} from '@/components/admin/vouchers/admin-vouchers-table';
import { buttonVariants } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const TABS: readonly {
  value: AdminVoucherTabKey;
  label: string;
  description: string;
}[] = [
  {
    value: 'PENDING_APPROVAL',
    label: 'Chờ duyệt',
    description: 'Voucher công khai của nhà tổ chức đang chờ duyệt',
  },
  {
    value: 'PLATFORM',
    label: 'Voucher sàn',
    description: 'Mã trợ giá do DGT Events phát hành',
  },
  {
    value: 'ORGANIZER',
    label: 'Voucher đối tác',
    description: 'Toàn bộ mã giảm giá do nhà tổ chức tạo',
  },
  {
    value: 'REJECTED',
    label: 'Từ chối',
    description: 'Voucher nhà tổ chức đã bị từ chối',
  },
];

export function AdminVouchersTabs() {
  const [activeTab, setActiveTab] =
    React.useState<AdminVoucherTabKey>('PENDING_APPROVAL');

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Quản lý Voucher</h1>
          <p className="text-sm text-muted-foreground">
            Quản lý voucher sàn và duyệt voucher đối tác.
          </p>
        </div>

        <Link
          href="/admin/vouchers/create"
          className={buttonVariants({ size: 'sm', className: 'self-start' })}
        >
          <Plus className="size-4" />
          Tạo voucher sàn
        </Link>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(val) =>
          setActiveTab((val as AdminVoucherTabKey) ?? 'PENDING_APPROVAL')
        }
        className="space-y-4"
      >
        <TabsList variant="line" className="w-full justify-start border-b">
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {TABS.map((item) => (
          <TabsContent key={item.value} value={item.value}>
            {activeTab === item.value ? (
              <AdminVouchersTable
                tab={item.value}
                description={item.description}
              />
            ) : null}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
