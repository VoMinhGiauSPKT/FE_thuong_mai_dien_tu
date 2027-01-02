'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { BannerBookingsTable } from '@/components/shared/banner-bookings-table';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SessionExpiredError } from '@/lib/api';
import { BANNER_FILTER_TABS } from '@/lib/constants';
import { formatCurrencyVnd } from '@/lib/format';
import { bannersService } from '@/services/banners.service';
import type { AdminBannerSummary, BannerFilterGroup } from '@/types/banner';

export function AdminBannersClient() {
  const [group, setGroup] =
    React.useState<BannerFilterGroup>('PENDING_APPROVAL');
  const [summary, setSummary] = React.useState<AdminBannerSummary | null>(null);

  React.useEffect(() => {
    let ignore = false;
    async function run() {
      try {
        const sumRes = await bannersService.getAdminSummary();
        if (!ignore) setSummary(sumRes);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải thông tin tổng quan banner',
        );
      }
    }
    void run();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight">
          Quản lý Banner trang chủ
        </h1>
        <p className="text-sm text-muted-foreground">
          Xét duyệt yêu cầu quảng cáo 5 vị trí banner trang chủ từ Nhà tổ chức.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Đang hiển thị</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums">
              {summary
                ? `${summary.activeSlotsCount} / ${summary.totalSlots}`
                : '—'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Chờ duyệt</CardDescription>
            <CardTitle className="text-2xl font-bold text-amber-600 tabular-nums">
              {summary ? summary.pendingApprovalCount : '—'}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Tổng doanh thu Banner</CardDescription>
            <CardTitle className="text-2xl font-bold text-emerald-700 tabular-nums">
              {summary ? formatCurrencyVnd(summary.totalBannerRevenue) : '—'}
            </CardTitle>
          </CardHeader>
        </Card>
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

      <BannerBookingsTable key={group} mode="admin" group={group} />
    </div>
  );
}
