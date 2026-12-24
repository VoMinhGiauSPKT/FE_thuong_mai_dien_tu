import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  AdminDashboardOverview,
  DashboardDays,
  GetAdminDashboardParams,
  GetSecurityLogsParams,
  OrganizerDashboardOverview,
  SecurityLogItem,
  SystemHealthMetrics,
} from '@/types/dashboard';

export const dashboardService = {
  getAdminOverview(params: GetAdminDashboardParams = { days: 7 }) {
    const qs = buildQueryString(params);
    return apiFetch<AdminDashboardOverview>(`/admin/dashboard/overview${qs}`);
  },

  getSystemHealth() {
    return apiFetch<SystemHealthMetrics>('/admin/dashboard/system-health');
  },

  getSecurityLogs(params: GetSecurityLogsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<SecurityLogItem>>(
      `/admin/dashboard/security-logs${qs}`,
    );
  },

  getOrganizerOverview(params: { days?: DashboardDays; eventId?: number } = {}) {
    const qs = buildQueryString(params);
    return apiFetch<OrganizerDashboardOverview>(
      `/organizer/dashboard/overview${qs}`,
    );
  },
};
