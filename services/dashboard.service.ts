import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type {
  AdminDashboardOverview,
  DashboardDays,
  OrganizerDashboardOverview,
  SystemHealthMetrics,
} from '@/types/dashboard';

export const dashboardService = {
  getAdminOverview(days: DashboardDays = 7) {
    const qs = buildQueryString({ days });
    return apiFetch<AdminDashboardOverview>(`/admin/dashboard/overview${qs}`);
  },

  getSystemHealth() {
    return apiFetch<SystemHealthMetrics>('/admin/dashboard/system-health');
  },

  getOrganizerOverview(params: { days?: DashboardDays; eventId?: number } = {}) {
    const qs = buildQueryString(params);
    return apiFetch<OrganizerDashboardOverview>(
      `/organizer/dashboard/overview${qs}`,
    );
  },
};
