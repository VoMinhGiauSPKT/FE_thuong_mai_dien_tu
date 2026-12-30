'use client';

import * as React from 'react';
import { AdminPayoutsTable } from '@/components/admin/payouts/admin-payouts-table';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatCurrencyVnd } from '@/lib/format';
import type { AdminPayoutsKpis, PayoutTab } from '@/types/payout';

export function AdminPayoutsClient() {
  const [activeTab, setActiveTab] = React.useState<PayoutTab>('DUE');
  const [kpis, setKpis] = React.useState<AdminPayoutsKpis>({
    holdingAmount: 0,
    dueAmount: 0,
    totalPaidOut: 0,
    notDueCount: 0,
    dueCount: 0,
    paidCount: 0,
  });

  const handleKpisLoaded = React.useCallback((next: AdminPayoutsKpis) => {
    setKpis(next);
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Giải ngân</h1>
        <p className="text-sm text-muted-foreground">
          Đối soát doanh thu, đơn hàng và giải ngân cho Nhà tổ chức sau 7 ngày
          kể từ khi sự kiện kết thúc.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader>
            <CardDescription>Đang tạm giữ</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums">
              {formatCurrencyVnd(kpis.holdingAmount)}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {kpis.notDueCount} sự kiện
            </p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Chờ giải ngân</CardDescription>
            <CardTitle className="text-2xl font-bold text-primary tabular-nums">
              {formatCurrencyVnd(kpis.dueAmount)}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {kpis.dueCount} sự kiện
            </p>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Đã giải ngân</CardDescription>
            <CardTitle className="text-2xl font-bold text-emerald-700 tabular-nums">
              {formatCurrencyVnd(kpis.totalPaidOut)}
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              {kpis.paidCount} sự kiện
            </p>
          </CardHeader>
        </Card>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === 'DUE' || value === 'NOT_DUE' || value === 'PAID') {
            setActiveTab(value);
          }
        }}
      >
        <TabsList>
          <TabsTrigger value="DUE">
            Cần giải ngân ({kpis.dueCount})
          </TabsTrigger>
          <TabsTrigger value="NOT_DUE">
            Chưa đến hạn ({kpis.notDueCount})
          </TabsTrigger>
          <TabsTrigger value="PAID">
            Đã giải ngân ({kpis.paidCount})
          </TabsTrigger>
        </TabsList>

        {(['DUE', 'NOT_DUE', 'PAID'] as const).map((tabKey) => (
          <TabsContent key={tabKey} value={tabKey} className="mt-4">
            {activeTab === tabKey ? (
              <AdminPayoutsTable
                tab={tabKey}
                onKpisLoaded={handleKpisLoaded}
              />
            ) : null}
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
