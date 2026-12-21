'use client';

import { CheckCircle2, Clock3, LayoutGrid, Plus, XCircle } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import {
  OrganizerEventsTable,
  type OrganizerEventFilterTab,
} from '@/components/organizer/events/organizer-events-table';
import { buttonVariants } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const ORGANIZER_EVENT_TABS: readonly {
  value: OrganizerEventFilterTab;
  label: string;
  description: string;
  icon: typeof LayoutGrid;
}[] = [
    {
      value: 'ALL',
      label: 'Tất cả',
      description: 'Toàn bộ sự kiện do đơn vị của bạn tạo.',
      icon: LayoutGrid,
    },
    {
      value: 'PENDING_APPROVAL',
      label: 'Chờ duyệt',
      description: 'Sự kiện đã gửi lên và đang chờ Admin phê duyệt.',
      icon: Clock3,
    },
    {
      value: 'PUBLISHED',
      label: 'Đã đăng',
      description: 'Sự kiện đã được duyệt và đang hiển thị công khai.',
      icon: CheckCircle2,
    },
    {
      value: 'REJECTED',
      label: 'Từ chối',
      description: 'Sự kiện bị từ chối cần chỉnh sửa lại thông tin.',
      icon: XCircle,
    },
  ];

export function OrganizerEventsWorkspace() {
  const [activeTab, setActiveTab] =
    React.useState<OrganizerEventFilterTab>('ALL');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Quản lý Sự kiện
          </h1>
          <p className="text-sm text-muted-foreground">
            Tạo mới, chỉnh sửa thông tin địa điểm và theo dõi trạng thái duyệt
            sự kiện của bạn.
          </p>
        </div>

        <Link
          href="/organizer/events/create"
          className={buttonVariants({ size: 'sm' })}
        >
          <Plus className="size-4" />
          Tạo sự kiện mới
        </Link>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          const matched = ORGANIZER_EVENT_TABS.find(
            (tab) => tab.value === value,
          );
          if (matched) {
            setActiveTab(matched.value);
          }
        }}
      >
        <TabsList>
          {ORGANIZER_EVENT_TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger key={tab.value} value={tab.value}>
                <Icon />
                {tab.label}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {ORGANIZER_EVENT_TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-4">
            {activeTab === tab.value ? (
              <OrganizerEventsTable
                statusFilter={tab.value}
                description={tab.description}
              />
            ) : null}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

