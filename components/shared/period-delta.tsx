'use client';

import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { formatCurrencyVnd } from '@/lib/format';

export function PeriodDelta({
  current,
  previous,
  percent,
}: {
  current: number;
  previous: number;
  percent: number | null;
}) {
  if (percent === null && current > 0) {
    return (
      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
        <ArrowUpRight className="size-3.5" />
        Mới so với kỳ trước ({formatCurrencyVnd(previous)})
      </p>
    );
  }

  const pct = percent ?? 0;
  if (pct > 0) {
    return (
      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
        <ArrowUpRight className="size-3.5" />+{pct}% so với kỳ trước
      </p>
    );
  }
  if (pct < 0) {
    return (
      <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-destructive">
        <ArrowDownRight className="size-3.5" />
        {pct}% so với kỳ trước
      </p>
    );
  }

  return (
    <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
      <Minus className="size-3.5" />
      0% so với kỳ trước
    </p>
  );
}
