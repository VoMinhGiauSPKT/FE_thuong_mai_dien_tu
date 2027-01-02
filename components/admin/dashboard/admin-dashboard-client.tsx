'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { AdminDashboardKpiCards } from '@/components/admin/dashboard/admin-dashboard-kpi-cards';
import { AdminDashboardToolbar } from '@/components/admin/dashboard/admin-dashboard-toolbar';
import { AdminFunnelCard } from '@/components/admin/dashboard/admin-funnel-card';
import { AdminGeoMap } from '@/components/admin/dashboard/admin-geo-map';
import { AdminRevenueCategoryCharts } from '@/components/admin/dashboard/admin-revenue-category-charts';
import { TrafficSourcesChartCard } from '@/components/shared/traffic-sources-chart-card';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import {
  getPresetDateRange,
  isValidPreset,
  parseDateKey,
} from '@/lib/dashboard-date';
import { exportAdminDashboardExcel } from '@/lib/dashboard-excel';
import { dashboardService } from '@/services/dashboard.service';
import type { AdminDashboardOverview, DatePreset } from '@/types/dashboard';

export function AdminDashboardClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlPreset = searchParams.get('preset');
  const urlFrom = searchParams.get('from');
  const urlTo = searchParams.get('to');
  const selectedCategorySlug = searchParams.get('category') || null;
  const selectedCity = searchParams.get('city') || null;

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

  const [overview, setOverview] = React.useState<AdminDashboardOverview | null>(
    null,
  );
  const [loadingOverview, setLoadingOverview] = React.useState(true);
  const [exporting, setExporting] = React.useState(false);

  const selectedCategoryId = React.useMemo(() => {
    if (!selectedCategorySlug || !overview) return undefined;
    return overview.filterOptions.categories.find(
      (c) => c.slug === selectedCategorySlug,
    )?.id;
  }, [selectedCategorySlug, overview]);

  const updateUrlParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value) {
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

  React.useEffect(() => {
    let ignore = false;

    async function loadOverview() {
      setLoadingOverview(true);
      try {
        const data = await dashboardService.getAdminOverview({
          from,
          to,
          categoryId: selectedCategoryId,
          city: selectedCity ?? undefined,
        });
        if (!ignore) setOverview(data);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải dữ liệu tổng quan Admin',
        );
      } finally {
        if (!ignore) setLoadingOverview(false);
      }
    }

    void loadOverview();
    return () => {
      ignore = true;
    };
  }, [from, to, selectedCategoryId, selectedCity]);

  const categories = overview?.filterOptions.categories ?? [];
  const selectedCategoryName =
    categories.find((c) => c.slug === selectedCategorySlug)?.name ??
    'Tất cả danh mục';

  const handleExportExcel = React.useCallback(async () => {
    if (!overview || exporting) return;
    setExporting(true);
    try {
      await exportAdminDashboardExcel(overview, {
        categoryLabel: selectedCategoryName,
        cityLabel: selectedCity,
      });
      toast.success('Đã xuất báo cáo Excel');
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : 'Không thể xuất file Excel',
      );
    } finally {
      setExporting(false);
    }
  }, [overview, exporting, selectedCategoryName, selectedCity]);

  return (
    <div className="space-y-5">
      <AdminDashboardToolbar
        preset={preset}
        from={from}
        to={to}
        onSelectPreset={(nextPreset) => {
          const range = getPresetDateRange(nextPreset);
          updateUrlParams({
            preset: nextPreset,
            from: range.from,
            to: range.to,
          });
        }}
        onApplyCustomRange={(nextFrom, nextTo) => {
          updateUrlParams({
            preset: 'custom',
            from: nextFrom,
            to: nextTo,
          });
        }}
        categories={categories}
        selectedCategorySlug={selectedCategorySlug}
        onSelectCategorySlug={(slug) => updateUrlParams({ category: slug })}
        selectedCity={selectedCity}
        onClearCity={() => updateUrlParams({ city: null })}
        onExportExcel={() => void handleExportExcel()}
        exporting={exporting}
        canExport={Boolean(overview) && !loadingOverview}
      />

      {!overview && loadingOverview ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      ) : overview ? (
        <div
          className={`space-y-5 transition-opacity ${loadingOverview ? 'opacity-65' : 'opacity-100'}`}
        >
          <AdminDashboardKpiCards
            kpis={overview.kpis}
            comparison={overview.comparison}
          />

          <AdminRevenueCategoryCharts
            revenueChart={overview.revenueChart}
            bucketUnit={overview.dateRange.bucketUnit}
            categoryBreakdown={overview.categoryBreakdown}
            selectedCategoryId={selectedCategoryId ?? null}
            onToggleCategory={(catId) => {
              const target = categories.find((c) => c.id === catId);
              if (!target) return;
              updateUrlParams({
                category:
                  selectedCategorySlug === target.slug ? null : target.slug,
              });
            }}
          />

          <TrafficSourcesChartCard
            data={overview.trafficSources ?? []}
            title="Nguồn truy cập từ Mạng xã hội & UTM"
            description="Tỷ lệ lượt truy cập toàn sàn theo link UTM (Facebook, TikTok, Zalo, Instagram, YouTube, Google...)."
          />

          <AdminFunnelCard
            funnel={overview.funnel}
            totalTicketsSold={overview.kpis.totalTicketsSold}
          />

          <AdminGeoMap
            data={overview.geoBreakdown}
            selectedCity={selectedCity}
            onSelectCity={(city) => updateUrlParams({ city })}
          />
        </div>
      ) : null}
    </div>
  );
}
