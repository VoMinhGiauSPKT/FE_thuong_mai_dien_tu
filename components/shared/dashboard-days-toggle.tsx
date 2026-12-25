'use client';

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { DASHBOARD_DAYS_OPTIONS } from '@/lib/constants';
import type { DashboardDays } from '@/types/dashboard';

interface DashboardDaysToggleProps {
  value: DashboardDays;
  onChange: (days: DashboardDays) => void;
}

export function DashboardDaysToggle({
  value,
  onChange,
}: DashboardDaysToggleProps) {
  return (
    <ToggleGroup
      variant="outline"
      size="sm"
      spacing={0}
      value={[String(value)]}
      onValueChange={(vals) => {
        const latest = vals[vals.length - 1];
        const parsed = Number(latest);
        if (parsed === 7 || parsed === 30 || parsed === 90) {
          onChange(parsed);
        }
      }}
      className="bg-card"
    >
      {DASHBOARD_DAYS_OPTIONS.map((opt) => (
        <ToggleGroupItem
          key={opt.value}
          value={String(opt.value)}
          className="h-9 px-3 text-xs data-pressed:bg-primary data-pressed:text-primary-foreground"
        >
          {opt.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
