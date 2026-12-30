'use client';

import { PeriodDelta } from '@/components/shared/period-delta';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatCurrencyVnd } from '@/lib/format';
import type { AdminDashboardOverview } from '@/types/dashboard';

export function AdminDashboardKpiCards({
  kpis,
  comparison,
}: {
  kpis: AdminDashboardOverview['kpis'];
  comparison: AdminDashboardOverview['comparison'];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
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
          <CardDescription>Lợi nhuận</CardDescription>
          <CardTitle className="text-2xl font-bold text-emerald-700 tabular-nums">
            {formatCurrencyVnd(kpis.platformFee)}
          </CardTitle>
          <PeriodDelta
            current={kpis.platformFee}
            previous={comparison.prevPlatformFee}
            percent={comparison.platformFeeChangePercent}
          />
        </CardHeader>
      </Card>
    </div>
  );
}
