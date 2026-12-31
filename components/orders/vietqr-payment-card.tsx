'use client';

import { Check, Copy, Loader2 } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrencyVnd } from '@/lib/format';
import type { OrderPaymentInfo } from '@/types/order';

function CopyRow({
  label,
  value,
  displayValue,
  copiedKey,
  onCopy,
}: {
  label: string;
  value: string;
  displayValue?: string;
  copiedKey: string | null;
  onCopy: (key: string, text: string) => void;
}) {
  const isCopied = copiedKey === label;
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/20 px-3 py-2 text-sm">
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p className="truncate font-mono text-xs font-semibold text-foreground sm:text-sm">
          {displayValue ?? value}
        </p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Sao chép ${label}`}
        onClick={() => onCopy(label, value)}
      >
        {isCopied ? (
          <Check className="size-4 text-emerald-600" />
        ) : (
          <Copy className="size-4" />
        )}
      </Button>
    </div>
  );
}

interface VietQrPaymentCardProps {
  orderCode: string;
  paymentInfo: OrderPaymentInfo;
}

export function VietQrPaymentCard({
  orderCode,
  paymentInfo,
}: VietQrPaymentCardProps) {
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  async function handleCopy(label: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(label);
      toast.success(`Đã sao chép ${label}`);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === label ? null : prev));
      }, 1500);
    } catch {
      toast.error('Không thể sao chép, vui lòng copy thủ công');
    }
  }

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Quét mã để thanh toán</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 pt-4">
        <div className="mx-auto w-fit rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={paymentInfo.qrUrl}
            alt={`Mã VietQR cho đơn ${orderCode}`}
            className="mx-auto h-64 w-auto object-contain"
          />
        </div>

        <div className="space-y-2">
          <CopyRow
            label="Ngân hàng"
            value={paymentInfo.bankId}
            displayValue={
              paymentInfo.bankId === 'TPB'
                ? 'TPBank (TPB)'
                : paymentInfo.bankId
            }
            copiedKey={copiedKey}
            onCopy={(k, v) => void handleCopy(k, v)}
          />
          <CopyRow
            label="Số tài khoản"
            value={paymentInfo.accountNo}
            copiedKey={copiedKey}
            onCopy={(k, v) => void handleCopy(k, v)}
          />
          <CopyRow
            label="Số tiền"
            value={String(Math.round(paymentInfo.totalAmount))}
            displayValue={formatCurrencyVnd(paymentInfo.totalAmount)}
            copiedKey={copiedKey}
            onCopy={(k, v) => void handleCopy(k, v)}
          />
          <CopyRow
            label="Nội dung chuyển khoản"
            value={paymentInfo.transferContent}
            copiedKey={copiedKey}
            onCopy={(k, v) => void handleCopy(k, v)}
          />
        </div>

        <div className="flex items-center justify-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs font-medium text-amber-800">
          <Loader2 className="size-4 animate-spin" />
          <span>Hệ thống đang tự động chờ nhận thanh toán...</span>
        </div>
      </CardContent>
    </Card>
  );
}
