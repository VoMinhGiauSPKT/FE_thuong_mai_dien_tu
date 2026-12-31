'use client';

import { CheckCircle2, Ticket } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function OrderPaidSuccessCard({ orderCode }: { orderCode: string }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <Card>
        <CardContent className="flex flex-col items-center gap-4 p-8">
          <div className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="size-9" />
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-foreground">
              Thanh toán thành công!
            </h1>
            <p className="text-sm text-muted-foreground">
              Đơn hàng <strong className="font-mono">{orderCode}</strong> đã
              được xác nhận và xuất vé QR điện tử.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Link href="/profile/tickets" className={buttonVariants()}>
              <Ticket className="size-4" />
              Xem vé điện tử
            </Link>
            <Link
              href="/profile/orders"
              className={buttonVariants({ variant: 'outline' })}
            >
              Đơn hàng của tôi
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
