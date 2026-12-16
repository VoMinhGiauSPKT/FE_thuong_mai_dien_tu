'use client';

import { UserPlus, Users } from 'lucide-react';
import * as React from 'react';
import { CreateStaffForm } from '@/components/organizer/staff/create-staff-form';
import { OrganizerStaffTable } from '@/components/organizer/staff/organizer-staff-table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

type StaffTabKey = 'create' | 'list';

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
