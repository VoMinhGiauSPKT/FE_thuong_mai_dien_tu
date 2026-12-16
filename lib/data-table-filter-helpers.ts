import type { ColumnFiltersState } from '@tanstack/react-table';

export function getSingleFilterValue(
  filters: ColumnFiltersState,
  columnId: string,
): string | undefined {
  const match = filters.find((item) => item.id === columnId);
  if (!match) return undefined;

  if (typeof match.value === 'string') {
    const trimmed = match.value.trim();
    return trimmed === '' ? undefined : trimmed;
  }

  if (Array.isArray(match.value) && match.value.length === 1) {
    const first = String(match.value[0]).trim();
    return first === '' ? undefined : first;
  }

  return undefined;
}

export function getMultiFilterValues(
  filters: ColumnFiltersState,
  columnId: string,
): string[] | undefined {
  const match = filters.find((item) => item.id === columnId);
  if (!match) return undefined;

  if (typeof match.value === 'string') {
    const values = match.value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
    return values.length > 0 ? values : undefined;
  }

  if (Array.isArray(match.value)) {
    const values = match.value
      .map((item) => String(item).trim())
      .filter(Boolean);
    return values.length > 0 ? values : undefined;
  }

  return undefined;
}
