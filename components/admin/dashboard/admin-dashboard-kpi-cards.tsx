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
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader>
          <CardDescription>Doanh thu thuần (bán vé)</CardDescription>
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
          <CardDescription>Tổng lợi nhuận sàn</CardDescription>
          <CardTitle className="text-2xl font-bold text-emerald-700 tabular-nums">
            {formatCurrencyVnd(kpis.totalProfit)}
          </CardTitle>
          <p className="text-xs text-muted-foreground tabular-nums">
            Phí vé (5%): {formatCurrencyVnd(kpis.platformFee)} • Banner:{' '}
            {formatCurrencyVnd(kpis.bannerRevenue)}
          </p>
          <PeriodDelta
            current={kpis.totalProfit}
            previous={comparison.prevTotalProfit}
            percent={comparison.totalProfitChangePercent}
          />
        </CardHeader>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Doanh thu Banner</CardDescription>
          <CardTitle className="text-2xl font-bold text-cta tabular-nums">
            {formatCurrencyVnd(kpis.bannerRevenue)}
          </CardTitle>
          <PeriodDelta
            current={kpis.bannerRevenue}
            previous={comparison.prevBannerRevenue}
            percent={comparison.bannerRevenueChangePercent}
          />
        </CardHeader>
      </Card>
    </div>
  );
}
