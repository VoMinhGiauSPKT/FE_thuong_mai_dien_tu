'use client';

import {
  ArrowUpRight,
  CircleDollarSign,
  Layers,
  ReceiptText,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { formatCurrencyVnd } from '@/lib/format';
import type { AdminDashboardOverview } from '@/types/dashboard';

export function AdminDashboardKpiCards({
  days,
  kpis,
}: {
  days: number;
  kpis: AdminDashboardOverview['kpis'];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader>
          <CardDescription>Doanh thu thuần (GMV)</CardDescription>
          <CardTitle className="text-xl font-bold tabular-nums">
            {formatCurrencyVnd(kpis.netRevenue)}
          </CardTitle>
          <CardAction>
            <Badge
              variant="outline"
              className="border-primary/25 bg-accent text-primary"
            >
              <CircleDollarSign className="size-3" />
              {days}d
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          Gross: {formatCurrencyVnd(kpis.grossRevenue)}
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Phí sàn thu được (5%)</CardDescription>
          <CardTitle className="text-xl font-bold text-emerald-700 tabular-nums">
            {formatCurrencyVnd(kpis.platformFee)}
          </CardTitle>
          <CardAction>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-emerald-700"
            >
              <TrendingUp className="size-3" />
              5%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          Trả đối tác: {formatCurrencyVnd(kpis.organizerNetTotal)}
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Giá trị đơn TB (AOV)</CardDescription>
          <CardTitle className="text-xl font-bold tabular-nums">
            {formatCurrencyVnd(kpis.aov)}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              <ReceiptText className="size-3" />
              {kpis.totalTicketsSold} vé
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          Check-in: {kpis.totalCheckedIn}/{kpis.totalTicketsSold} vé
        </CardFooter>
      </Card>

      <Link href="/admin/events" className="block">
        <Card className="h-full transition-all hover:-translate-y-0.5 hover:ring-primary/30">
          <CardHeader>
            <CardDescription>Sự kiện chờ duyệt</CardDescription>
            <CardTitle className="text-xl font-bold tabular-nums">
              {kpis.pendingEventsCount}
            </CardTitle>
            <CardAction>
              <Badge
                variant="outline"
                className="border-amber-200 bg-amber-50 text-amber-700"
              >
                <Layers className="size-3" />
                Duyệt
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="justify-between text-xs text-primary">
            <span>Mở hàng đợi kiểm duyệt</span>
            <ArrowUpRight className="size-3.5" />
          </CardFooter>
        </Card>
      </Link>
    </div>
  );
}
