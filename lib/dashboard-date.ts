import { DASHBOARD_DATE_PRESETS } from '@/lib/constants';
import type { DatePreset } from '@/types/dashboard';

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(value: string | null | undefined): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }
  return date;
}

export function getPresetDateRange(
  preset: Exclude<DatePreset, 'custom'>,
): { from: string; to: string } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  switch (preset) {
    case 'today': {
      const key = formatDateKey(today);
      return { from: key, to: key };
    }
    case 'yesterday': {
      const d = new Date(today);
      d.setDate(d.getDate() - 1);
      const key = formatDateKey(d);
      return { from: key, to: key };
    }
    case '7d': {
      const start = new Date(today);
      start.setDate(start.getDate() - 6);
      return { from: formatDateKey(start), to: formatDateKey(today) };
    }
    case '30d': {
      const start = new Date(today);
      start.setDate(start.getDate() - 29);
      return { from: formatDateKey(start), to: formatDateKey(today) };
    }
    case 'this_month': {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      return { from: formatDateKey(start), to: formatDateKey(today) };
    }
    case 'this_year': {
      const start = new Date(today.getFullYear(), 0, 1);
      return { from: formatDateKey(start), to: formatDateKey(today) };
    }
  }
}

export function isValidPreset(value: string | null): value is DatePreset {
  return DASHBOARD_DATE_PRESETS.some((p) => p.value === value);
}

export function getPresetLabel(preset: DatePreset): string {
  return (
    DASHBOARD_DATE_PRESETS.find((p) => p.value === preset)?.label ?? 'Tùy chọn'
  );
}

function formatDayMonth(date: Date, withYear: boolean): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return withYear ? `${d}/${m}/${date.getFullYear()}` : `${d}/${m}`;
}

export function formatShortRange(from: string, to: string): string {
  const start = parseDateKey(from);
  const end = parseDateKey(to);
  if (!start || !end) return '';

  const crossYear = start.getFullYear() !== end.getFullYear();
  if (from === to) {
    return formatDayMonth(start, false);
  }
  return `${formatDayMonth(start, crossYear)} – ${formatDayMonth(end, crossYear)}`;
}

export function formatChartBucketLabel(
  value: string,
  bucketUnit: 'day' | 'month',
): string {
  if (bucketUnit === 'month') {
    const [y, m] = value.split('-');
    return `T${Number(m)}/${y.slice(-2)}`;
  }
  const [, m, d] = value.split('-');
  return `${d}/${m}`;
}
