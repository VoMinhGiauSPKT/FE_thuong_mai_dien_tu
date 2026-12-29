'use client';

import {
  CircleDollarSign,
  ReceiptText,
  ScanLine,
  Wallet,
} from 'lucide-react';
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
import type { OrganizerDashboardOverview } from '@/types/dashboard';

export function OrganizerDashboardKpiCards({
  days,
  kpis,
}: {
  days: number;
  kpis: OrganizerDashboardOverview['kpis'];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader>
          <CardDescription>Doanh thu thuần</CardDescription>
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
          Phí sàn (5%): {formatCurrencyVnd(kpis.platformFee)}
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Thực nhận dự kiến (95%)</CardDescription>
          <CardTitle className="text-xl font-bold text-emerald-700 tabular-nums">
            {formatCurrencyVnd(kpis.netPayout)}
          </CardTitle>
          <CardAction>
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-emerald-700"
            >
              <Wallet className="size-3" />
              95%
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          Giải ngân sau khi sự kiện kết thúc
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
              AOV
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          Tổng vé bán: {kpis.totalTicketsSold} vé
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardDescription>Tỷ lệ Check-in thực tế</CardDescription>
          <CardTitle className="text-xl font-bold tabular-nums">
            {kpis.checkInRate}%
          </CardTitle>
          <CardAction>
            <Badge
              variant="outline"
              className="border-sky-200 bg-sky-50 text-sky-700"
            >
              <ScanLine className="size-3" />
              QR
            </Badge>
          </CardAction>
        </CardHeader>
        <CardFooter className="text-xs text-muted-foreground">
          {kpis.totalCheckedIn} / {kpis.totalTicketsSold} vé đã soát vào cổng
        </CardFooter>
      </Card>
    </div>
  );
}
