'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';
import {
  getPresetDateRange,
  isValidPreset,
  parseDateKey,
} from '@/lib/dashboard-date';
import type { DatePreset } from '@/types/dashboard';

export function useDashboardDateParams() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlPreset = searchParams.get('preset');
  const urlFrom = searchParams.get('from');
  const urlTo = searchParams.get('to');

  const hasValidCustomRange = Boolean(
    parseDateKey(urlFrom) && parseDateKey(urlTo),
  );
  const preset: DatePreset = isValidPreset(urlPreset)
    ? urlPreset
    : hasValidCustomRange
      ? 'custom'
      : '30d';

  const defaultRange = React.useMemo(
    () => getPresetDateRange(preset === 'custom' ? '30d' : preset),
    [preset],
  );
  const from =
    preset === 'custom' && hasValidCustomRange && urlFrom
      ? urlFrom
      : defaultRange.from;
  const to =
    preset === 'custom' && hasValidCustomRange && urlTo
      ? urlTo
      : defaultRange.to;

  const updateUrlParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === 'ALL') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return {
    searchParams,
    preset,
    from,
    to,
    updateUrlParams,
  };
}
