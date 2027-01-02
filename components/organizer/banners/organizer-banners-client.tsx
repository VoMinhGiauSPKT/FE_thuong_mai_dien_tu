'use client';

import { Plus } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { BannerBookingsTable } from '@/components/shared/banner-bookings-table';
import { buttonVariants } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BANNER_FILTER_TABS } from '@/lib/constants';
import type { BannerFilterGroup } from '@/types/banner';

export function OrganizerBannersClient() {
  const [group, setGroup] =
    React.useState<BannerFilterGroup>('PENDING_APPROVAL');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Quảng cáo Banner trang chủ
          </h1>
          <p className="text-sm text-muted-foreground">
            Đăng ký 1 trong 5 vị trí banner nổi bật (hiển thị 7 ngày). Admin
            duyệt xong mới thanh toán VietQR.
          </p>
        </div>

        <Link href="/organizer/banners/create" className={buttonVariants()}>
          <Plus className="size-4" />
          Đăng ký Banner
        </Link>
      </div>

      <Tabs
        value={group}
        onValueChange={(value) => {
          if (value) setGroup(value as BannerFilterGroup);
        }}
      >
        <TabsList>
          {BANNER_FILTER_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <BannerBookingsTable key={group} mode="organizer" group={group} />
    </div>
  );
}
