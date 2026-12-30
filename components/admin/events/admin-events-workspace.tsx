'use client';

import {
  CheckCircle2,
  Clock3,
  History,
  XCircle,
} from 'lucide-react';
import * as React from 'react';
import { AdminEventsTable } from '@/components/admin/events/admin-events-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ADMIN_EVENT_TABS } from '@/lib/constants';
import type { AdminEventTabKey } from '@/types/event';

const TAB_ICONS: Record<AdminEventTabKey, typeof Clock3> = {
  PENDING_APPROVAL: Clock3,
  ACTIVE: CheckCircle2,
  FINISHED: History,
  REJECTED: XCircle,
};

export function AdminEventsWorkspace() {
  const [activeTab, setActiveTab] =
    React.useState<AdminEventTabKey>('PENDING_APPROVAL');

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Sự kiện</h1>
        <p className="text-sm text-muted-foreground">
          Duyệt sự kiện mới gửi lên và theo dõi vòng đời sự kiện trên sàn.
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (
            value === 'PENDING_APPROVAL' ||
            value === 'ACTIVE' ||
            value === 'FINISHED' ||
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
                tab={tab.value}
                description={tab.description}
              />
            ) : null}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
