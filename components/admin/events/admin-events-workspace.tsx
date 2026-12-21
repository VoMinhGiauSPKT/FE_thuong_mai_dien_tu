'use client';

import { CheckCircle2, Clock3, XCircle } from 'lucide-react';
import * as React from 'react';
import { AdminEventsTable } from '@/components/admin/events/admin-events-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ADMIN_EVENT_TABS } from '@/lib/constants';
import type { AdminEventTabStatus } from '@/types/event';

const TAB_ICONS: Record<AdminEventTabStatus, typeof Clock3> = {
  PENDING_APPROVAL: Clock3,
  PUBLISHED: CheckCircle2,
  REJECTED: XCircle,
};

export function AdminEventsWorkspace() {
  const [activeTab, setActiveTab] =
    React.useState<AdminEventTabStatus>('PENDING_APPROVAL');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Sự kiện</h1>
        <p className="text-sm text-muted-foreground">
          Duyệt sự kiện mới gửi lên và quản lý danh sách sự kiện trên sàn.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (
            value === 'PENDING_APPROVAL' ||
            value === 'PUBLISHED' ||
            value === 'REJECTED'
          ) {
            setActiveTab(value);
          }
        }}
      >
        <TabsList>
          {ADMIN_EVENT_TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.value];
            return (
              <TabsTrigger key={tab.value} value={tab.value}>
                <Icon />
                {tab.label}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {ADMIN_EVENT_TABS.map((tab) => (
          <TabsContent key={tab.value} value={tab.value} className="mt-4">
            {activeTab === tab.value ? (
              <AdminEventsTable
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
