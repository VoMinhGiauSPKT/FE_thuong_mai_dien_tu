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
import {
  formatDateKey,
  formatShortRange,
  parseDateKey,
} from '@/lib/dashboard-date';

type EventDatePreset = 'all' | 'today' | 'next_7d' | 'this_month' | 'custom';

const EVENT_DATE_PRESETS: readonly {
  value: EventDatePreset;
  label: string;
}[] = [
  { value: 'all', label: 'Tất cả ngày' },
  { value: 'today', label: 'Hôm nay' },
  { value: 'next_7d', label: '7 ngày tới' },
  { value: 'this_month', label: 'Tháng này' },
  { value: 'custom', label: 'Chọn khoảng ngày...' },
];

function getEventPresetRange(
  preset: Exclude<EventDatePreset, 'all' | 'custom'>,
): { from: string; to: string } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  switch (preset) {
    case 'today': {
      const key = formatDateKey(today);
      return { from: key, to: key };
    }
    case 'next_7d': {
      const end = new Date(today);
      end.setDate(end.getDate() + 6);
      return { from: formatDateKey(today), to: formatDateKey(end) };
    }
    case 'this_month': {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      return { from: formatDateKey(start), to: formatDateKey(end) };
    }
  }
}

interface EventDateFilterProps {
  from: string;
  to: string;
  onChange: (next: { from: string; to: string }) => void;
}

export function EventDateFilter({ from, to, onChange }: EventDateFilterProps) {
  const [open, setOpen] = React.useState(false);
  const [showCalendar, setShowCalendar] = React.useState(false);
  const [draftRange, setDraftRange] = React.useState<DateRange | undefined>(
    undefined,
  );

  const hasRange = Boolean(from || to);
  const triggerLabel = hasRange
    ? formatShortRange(from || to, to || from)
    : 'Tất cả ngày';

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen) {
      setShowCalendar(hasRange);
      setDraftRange(
        hasRange
          ? {
              from: parseDateKey(from) ?? undefined,
              to: parseDateKey(to) ?? undefined,
            }
          : undefined,
      );
    }
  }

  function handleApplyCustom() {
    if (!draftRange?.from) return;
    const nextFrom = formatDateKey(draftRange.from);
    const nextTo = formatDateKey(draftRange.to ?? draftRange.from);
    onChange({ from: nextFrom, to: nextTo });
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            className="h-9 w-full justify-start gap-2 bg-card px-3 font-normal md:w-auto md:min-w-44"
          >
            <CalendarIcon className="size-4 shrink-0 text-primary" />
            <span className="truncate text-sm text-foreground">
              {triggerLabel}
            </span>
          </Button>
        }
      />
      <PopoverContent
        align="end"
        className={showCalendar ? 'w-auto p-0' : 'w-48 p-1.5'}
      >
        <div className="flex flex-col sm:flex-row">
          <div className="flex min-w-44 flex-col gap-0.5 p-1.5">
            {EVENT_DATE_PRESETS.map((item) => {
              const isActive =
                item.value === 'all'
                  ? !hasRange && !showCalendar
                  : item.value === 'custom'
                    ? showCalendar
                    : false;
              return (
                <Button
                  key={item.value}
                  type="button"
                  variant={isActive ? 'secondary' : 'ghost'}
                  size="sm"
                  className="justify-start font-normal"
                  onClick={() => {
                    if (item.value === 'all') {
                      onChange({ from: '', to: '' });
                      setShowCalendar(false);
                      setOpen(false);
                      return;
                    }
                    if (item.value === 'custom') {
                      setShowCalendar(true);
                      return;
                    }
                    onChange(getEventPresetRange(item.value));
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
