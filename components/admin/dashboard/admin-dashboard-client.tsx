'use client';

import * as React from 'react';
import { toast } from 'sonner';
import { AdminDashboardFilters } from '@/components/admin/dashboard/admin-dashboard-filters';
import { AdminDashboardKpiCards } from '@/components/admin/dashboard/admin-dashboard-kpi-cards';
import { AdminDashboardTables } from '@/components/admin/dashboard/admin-dashboard-tables';
import { AdminFunnelCard } from '@/components/admin/dashboard/admin-funnel-card';
import { AdminGeoMap } from '@/components/admin/dashboard/admin-geo-map';
import { AdminRevenueCategoryCharts } from '@/components/admin/dashboard/admin-revenue-category-charts';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { dashboardService } from '@/services/dashboard.service';
import type { AdminDashboardOverview, DashboardDays } from '@/types/dashboard';

export function AdminDashboardClient() {
  const [days, setDays] = React.useState<DashboardDays>(30);
  const [selectedCategoryId, setSelectedCategoryId] = React.useState<
    number | null
  >(null);
  const [selectedCity, setSelectedCity] = React.useState<string | null>(null);
  const [overview, setOverview] = React.useState<AdminDashboardOverview | null>(
    null,
  );
  const [loadingOverview, setLoadingOverview] = React.useState(true);

  React.useEffect(() => {
    let ignore = false;

    async function loadOverview() {
      setLoadingOverview(true);
      try {
        const data = await dashboardService.getAdminOverview({
          days,
          categoryId: selectedCategoryId ?? undefined,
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
  }, [days, selectedCategoryId, selectedCity]);

  return (
    <div className="space-y-5">
      <AdminDashboardFilters
        days={days}
        onDaysChange={setDays}
        categoryOptions={overview?.filterOptions?.categories ?? []}
        selectedCategoryId={selectedCategoryId}
        onSelectCategoryId={setSelectedCategoryId}
        cityOptions={overview?.filterOptions?.cities ?? []}
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
      />

      <div className="space-y-5">
        {loadingOverview || !overview ? (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
              <Skeleton className="h-28 rounded-xl" />
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              <Skeleton className="h-80 rounded-xl lg:col-span-2" />
              <Skeleton className="h-80 rounded-xl" />
            </div>
            <Skeleton className="h-80 rounded-xl" />
          </div>
        ) : (
          <>
            <AdminDashboardKpiCards
              days={overview.days}
              kpis={overview.kpis}
            />

            <AdminRevenueCategoryCharts
              revenueChart={overview.revenueChart}
              categoryBreakdown={overview.categoryBreakdown}
              selectedCategoryId={selectedCategoryId}
              onToggleCategory={(catId) =>
                setSelectedCategoryId((prev) => (prev === catId ? null : catId))
              }
            />

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <AdminGeoMap
                data={overview.geoBreakdown}
                selectedCity={selectedCity}
                onSelectCity={setSelectedCity}
              />

              <AdminFunnelCard
                funnel={overview.funnel}
                totalTicketsSold={overview.kpis.totalTicketsSold}
              />
            </div>

            <AdminDashboardTables
              topEvents={overview.topEvents}
              organizerSettlements={overview.organizerSettlements}
              onCrossFilterCity={setSelectedCity}
            />
          </>
        )}
      </div>
    </div>
  );
}
