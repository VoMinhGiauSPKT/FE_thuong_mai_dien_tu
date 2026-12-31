'use client';

import { CheckCircle2, Clock3, XCircle } from 'lucide-react';
import * as React from 'react';
import type { OrganizerTabStatus } from '@/components/admin/organizers/organizer-status-badges';
import { AdminOrganizersTable } from '@/components/admin/organizers/admin-organizers-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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

export function AdminOrganizersWorkspace() {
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
              <AdminOrganizersTable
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
