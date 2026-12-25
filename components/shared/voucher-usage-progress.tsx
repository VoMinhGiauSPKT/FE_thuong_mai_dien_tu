'use client';

import { cn } from 'cn';
import { Progress } from '@/components/ui/progress';

interface VoucherUsageProgressProps {
  usedCount: number;
  usageLimit: number;
  variant?: 'default' | 'compact' | 'picker';
  className?: string;
}

export function VoucherUsageProgress({
  usedCount,
  usageLimit,
  variant = 'default',
  className,
}: VoucherUsageProgressProps) {
  const safeLimit = Math.max(0, usageLimit);
  const safeUsed = Math.max(0, usedCount);
  const remaining = Math.max(0, safeLimit - safeUsed);
  const usedPercent =
    safeLimit > 0 ? Math.min(100, Math.round((safeUsed / safeLimit) * 100)) : 0;
  const isExhausted = safeLimit > 0 && remaining === 0;
  const isAlmostGone = !isExhausted && usedPercent >= 80;

  const indicatorColor = isExhausted
    ? '[&_[data-slot=progress-indicator]]:bg-rose-500'
    : isAlmostGone
      ? '[&_[data-slot=progress-indicator]]:bg-cta'
      : '[&_[data-slot=progress-indicator]]:bg-primary';

  const trackHeight =
    variant === 'default'
      ? '[&_[data-slot=progress-track]]:h-2'
      : '[&_[data-slot=progress-track]]:h-1.5';

  if (variant === 'compact') {
    return (
      <div className={cn('w-28 space-y-1', className)}>
        <div className="flex items-center justify-between gap-1 text-xs tabular-nums">
          <span
            className={
              isExhausted
                ? 'font-medium text-rose-600'
                : 'font-medium text-foreground'
            }
          >
            {isExhausted ? 'Đã hết' : `Còn ${remaining}`}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {usedPercent}%
          </span>
        </div>
        <Progress
          value={usedPercent}
          aria-label={`Đã dùng ${usedPercent}%`}
          className={cn('gap-0', trackHeight, indicatorColor)}
        />
      </div>
    );
  }

  if (variant === 'picker') {
    return (
      <div className={cn('space-y-1', className)}>
        <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums">
          <span
            className={
              isExhausted
                ? 'font-medium text-rose-600'
                : isAlmostGone
                  ? 'font-medium text-cta'
                  : 'text-muted-foreground'
            }
          >
            {isExhausted
              ? 'Đã hết lượt'
              : `Còn ${remaining}/${safeLimit} lượt`}
          </span>
        </div>
        <Progress
          value={usedPercent}
          aria-label={`Đã dùng ${usedPercent}%`}
          className={cn('gap-0', trackHeight, indicatorColor)}
        />
      </div>
    );
  }

  return (
    <div className={cn('space-y-1.5', className)}>
      <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
        <span
          className={
            isExhausted
              ? 'font-medium text-rose-600'
              : isAlmostGone
                ? 'font-medium text-cta'
                : 'text-muted-foreground'
          }
        >
          {isExhausted
            ? 'Đã hết lượt sử dụng'
            : `Còn lại ${remaining} / ${safeLimit} lượt`}
        </span>
        <span className="font-medium text-foreground">{usedPercent}%</span>
      </div>
      <Progress
        value={usedPercent}
        aria-label={`Đã dùng ${usedPercent}%`}
        className={cn('gap-0', trackHeight, indicatorColor)}
      />
    </div>
  );
}
