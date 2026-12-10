import type { UserRole } from '@/types/auth';

const ROLE_HOME_ROUTES: Record<UserRole, string> = {
  ADMIN: '/admin',
  ORGANIZER: '/organizer',
  STAFF: '/staff',
  CUSTOMER: '/',
};

export function getHomeRouteByRole(role: UserRole): string {
  return ROLE_HOME_ROUTES[role];
}
