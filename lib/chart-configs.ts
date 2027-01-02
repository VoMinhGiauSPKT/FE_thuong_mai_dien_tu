import type { ChartConfig } from '@/components/ui/chart';

export const FUNNEL_CHART_CONFIG = {
  value: { label: 'Số lượng', color: 'var(--chart-1)' },
} satisfies ChartConfig;

export const RADIAL_SUCCESS_CONFIG = {
  rate: { label: 'Thanh toán thành công', color: 'var(--chart-3)' },
} satisfies ChartConfig;
