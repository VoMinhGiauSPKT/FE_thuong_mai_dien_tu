import { apiFetch } from '@/lib/api';
import { buildQueryString } from '@/lib/query-string';
import type { PaginatedResponse } from '@/types/api';
import type {
  AdminDashboardOverview,
  GetAdminDashboardParams,
  GetOrganizerDashboardParams,
  GetSecurityLogsParams,
  OrganizerDashboardOverview,
  SecurityLogItem,
} from '@/types/dashboard';

export const dashboardService = {
  getAdminOverview(params: GetAdminDashboardParams = { days: 30 }) {
    const qs = buildQueryString(params);
    return apiFetch<AdminDashboardOverview>(`/admin/dashboard/overview${qs}`);
  },

  getSecurityLogs(params: GetSecurityLogsParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<PaginatedResponse<SecurityLogItem>>(
      `/admin/dashboard/security-logs${qs}`,
    );
  },

  getOrganizerOverview(params: GetOrganizerDashboardParams = {}) {
    const qs = buildQueryString(params);
    return apiFetch<OrganizerDashboardOverview>(
      `/organizer/dashboard/overview${qs}`,
    );
  },
};
