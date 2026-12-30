'use client';

import { PeriodDelta } from '@/components/shared/period-delta';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatCurrencyVnd } from '@/lib/format';
import type { OrganizerDashboardOverview } from '@/types/dashboard';

export function OrganizerDashboardKpiCards({
  kpis,
  comparison,
}: {
  kpis: OrganizerDashboardOverview['kpis'];
  comparison: OrganizerDashboardOverview['comparison'];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader>
          <CardDescription>Doanh thu thuần</CardDescription>
          <CardTitle className="text-2xl font-bold tabular-nums">
            {formatCurrencyVnd(kpis.netRevenue)}
          </CardTitle>
          <PeriodDelta
            current={kpis.netRevenue}
            previous={comparison.prevNetRevenue}
            percent={comparison.netRevenueChangePercent}
          />
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Thực nhận dự kiến (95%)</CardDescription>
          <CardTitle className="text-2xl font-bold text-emerald-700 tabular-nums">
            {formatCurrencyVnd(kpis.netPayout)}
          </CardTitle>
          <PeriodDelta
            current={kpis.netPayout}
            previous={comparison.prevNetPayout}
            percent={comparison.netPayoutChangePercent}
          />
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Giá trị đơn TB (AOV)</CardDescription>
          <CardTitle className="text-2xl font-bold tabular-nums">
            {formatCurrencyVnd(kpis.aov)}
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            Tổng vé bán: {kpis.totalTicketsSold} vé
          </p>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Tỷ lệ Check-in thực tế</CardDescription>
          <CardTitle className="text-2xl font-bold tabular-nums">
            {kpis.checkInRate}%
          </CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">
            {kpis.totalCheckedIn} / {kpis.totalTicketsSold} vé đã soát vào cổng
          </p>
        </CardHeader>
      </Card>
    </div>
  );
}
