import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { STAFF_REPORT_STATUS_DISPLAY } from '@/lib/constants';
import type { StaffReportStatus } from '@/types/staff-report';

const STATUS_DOT_CLASS: Record<StaffReportStatus, string> = {
  OPEN: 'bg-amber-500',
  IN_PROGRESS: 'bg-sky-500',
  RESOLVED: 'bg-emerald-500',
};

export function StaffReportStatusBadge({
  status,
  className,
}: {
  status: StaffReportStatus;
  className?: string;
}) {
  const display = STAFF_REPORT_STATUS_DISPLAY[status];
  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium',
        display.className,
        className,
      )}
    >
      <span
        className={cn('size-1.5 rounded-full', STATUS_DOT_CLASS[status])}
        aria-hidden="true"
      />
      {display.label}
    </Badge>
  );
}
