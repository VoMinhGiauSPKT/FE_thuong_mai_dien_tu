'use client';

import { CalendarIcon } from 'lucide-react';
import * as React from 'react';
import type { DateRange } from 'react-day-picker';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { DASHBOARD_DATE_PRESETS } from '@/lib/constants';
import {
  formatDateKey,
  formatShortRange,
  getPresetLabel,
  parseDateKey,
} from '@/lib/dashboard-date';
import type { DatePreset } from '@/types/dashboard';

interface DashboardDatePickerProps {
  preset: DatePreset;
  from: string;
  to: string;
  onSelectPreset: (preset: Exclude<DatePreset, 'custom'>) => void;
  onApplyCustomRange: (from: string, to: string) => void;
}

export function DashboardDatePicker({
  preset,
  from,
  to,
  onSelectPreset,
  onApplyCustomRange,
}: DashboardDatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [showCalendar, setShowCalendar] = React.useState(false);
  const [draftRange, setDraftRange] = React.useState<DateRange | undefined>(
    undefined,
  );

  const rangeLabel = formatShortRange(from, to);
  const activePresetLabel = getPresetLabel(preset);

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setShowCalendar(preset === 'custom');
      setDraftRange({
        from: parseDateKey(from) ?? undefined,
        to: parseDateKey(to) ?? undefined,
      });
    }
  }

  function handleApplyCustom() {
    if (!draftRange?.from) return;
    const nextFrom = formatDateKey(draftRange.from);
    const nextTo = formatDateKey(draftRange.to ?? draftRange.from);
    onApplyCustomRange(nextFrom, nextTo);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-9 gap-2 bg-card px-3 font-normal"
          >
            <CalendarIcon className="size-4 text-primary" />
            <span className="font-medium text-foreground">
              {activePresetLabel}
            </span>
            {rangeLabel ? (
              <span className="text-xs text-muted-foreground">
                ({rangeLabel})
              </span>
            ) : null}
          </Button>
        }
      />
      <PopoverContent
        align="end"
        className={showCalendar ? 'w-auto p-0' : 'w-48 p-1.5'}
      >
        <div className="flex flex-col sm:flex-row">
          <div className="flex min-w-44 flex-col gap-0.5 p-1.5">
            {DASHBOARD_DATE_PRESETS.map((item) => {
              const isActive =
                item.value === 'custom'
                  ? showCalendar
                  : !showCalendar && preset === item.value;
              return (
                <Button
                  key={item.value}
                  type="button"
                  variant={isActive ? 'secondary' : 'ghost'}
                  size="sm"
                  className="justify-start font-normal"
                  onClick={() => {
                    if (item.value === 'custom') {
                      setShowCalendar(true);
                      return;
                    }
                    onSelectPreset(item.value);
                    setShowCalendar(false);
                    setOpen(false);
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </div>

          {showCalendar ? (
            <div className="border-t border-border p-3 sm:border-t-0 sm:border-l">
              <Calendar
                mode="range"
                selected={draftRange}
                onSelect={setDraftRange}
                numberOfMonths={1}
                disabled={{ after: new Date() }}
              />
              <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-2.5">
                <span className="text-xs text-muted-foreground">
                  {draftRange?.from
                    ? formatShortRange(
                        formatDateKey(draftRange.from),
                        formatDateKey(draftRange.to ?? draftRange.from),
                      )
                    : 'Chọn ngày bắt đầu'}
                </span>
                <div className="flex gap-1.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setOpen(false)}
                  >
                    Hủy
                  </Button>
                  <Button
                    type="button"
                    size="xs"
                    disabled={!draftRange?.from}
                    onClick={handleApplyCustom}
                  >
                    Áp dụng
                  </Button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
