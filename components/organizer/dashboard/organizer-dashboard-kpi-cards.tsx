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
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
            <CardDescription>Thực nhận từ vé (95%)</CardDescription>
            <CardTitle className="text-2xl font-bold text-primary tabular-nums">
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
            <CardDescription>Chi phí Banner</CardDescription>
            <CardTitle className="text-2xl font-bold text-cta tabular-nums">
              {formatCurrencyVnd(kpis.bannerExpense)}
            </CardTitle>
            <PeriodDelta
              current={kpis.bannerExpense}
              previous={comparison.prevBannerExpense}
              percent={comparison.bannerExpenseChangePercent}
            />
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>
              Lợi nhuận ròng (sau chi phí Banner)
            </CardDescription>
            <CardTitle
              className={`text-2xl font-bold tabular-nums ${
                kpis.netProfit < 0 ? 'text-destructive' : 'text-emerald-700'
              }`}
            >
              {formatCurrencyVnd(kpis.netProfit)}
            </CardTitle>
            <PeriodDelta
              current={kpis.netProfit}
              previous={comparison.prevNetProfit}
              percent={comparison.netProfitChangePercent}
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
      </div>
    </div>
  );
}
