import { cn } from 'cn';
import { ReceiptText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ORDER_STATUS_DISPLAY } from '@/lib/constants';
import { formatCurrencyVnd } from '@/lib/format';
import type { StaffReportOrderSnapshot } from '@/types/staff-report';

export function StaffReportInvoiceTable({
  orders,
}: {
  orders: StaffReportOrderSnapshot[];
}) {
  if (orders.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-border/80 px-3.5 py-3 text-xs text-muted-foreground">
        <ReceiptText className="size-4 shrink-0 text-muted-foreground/60" />
        <span>Báo cáo này không gắn hóa đơn nào.</span>
      </div>
    );
  }

  const totalAmount = orders.reduce(
    (sum, order) => sum + (order.totalAmount ?? 0),
    0,
  );
  const hasAmounts = orders.some((order) => order.totalAmount !== null);

  return (
    <div className="overflow-hidden rounded-lg border border-border/80 bg-background">
      <div className="overflow-x-auto [scrollbar-width:thin]">
        <div className="max-h-64 overflow-y-auto [scrollbar-color:var(--border)_transparent] [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-border">
          <table className="w-full min-w-[440px] border-collapse text-left text-xs">
            <thead className="sticky top-0 z-10 border-b border-border/80 bg-muted/50 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
              <tr>
                <th className="px-3.5 py-2">Mã hóa đơn</th>
                <th className="px-3 py-2">Khách hàng</th>
                <th className="px-3 py-2">Trạng thái</th>
                <th className="px-3.5 py-2 text-right">Số tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {orders.map((order, idx) => (
                <tr
                  key={`${order.id ?? 'snap'}-${order.orderCode}-${idx}`}
                  className="transition-colors hover:bg-muted/30"
                >
                  <td className="px-3.5 py-2.5 font-mono font-medium whitespace-nowrap text-foreground">
                    {order.orderCode}
                  </td>
                  <td className="max-w-36 truncate px-3 py-2.5 text-muted-foreground">
                    {order.buyerName || '—'}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap">
                    {order.status ? (
                      <Badge
                        variant="outline"
                        className={cn(
                          'h-5 px-1.5 text-[10px] font-medium',
                          ORDER_STATUS_DISPLAY[order.status].className,
                        )}
                      >
                        {ORDER_STATUS_DISPLAY[order.status].label}
                      </Badge>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5 text-right font-medium whitespace-nowrap text-foreground tabular-nums">
                    {order.totalAmount !== null
                      ? formatCurrencyVnd(order.totalAmount)
                      : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {hasAmounts ? (
        <div className="flex items-center justify-between border-t border-border/80 bg-muted/30 px-3.5 py-2 text-xs">
          <span className="text-muted-foreground">
            Tổng ({orders.length} hóa đơn)
          </span>
          <span className="font-semibold text-foreground tabular-nums">
            {formatCurrencyVnd(totalAmount)}
          </span>
        </div>
      ) : null}
    </div>
  );
}
