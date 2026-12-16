import type { UserRole } from '@/types/auth';

export const MAX_ORGANIZATION_BIO_WORDS = 300;
export const SEARCH_DEBOUNCE_MS = 300;
export const DEFAULT_PAGE_SIZE = 10;

export const ROLE_DISPLAY: Record<
  UserRole,
  { label: string; className: string }
> = {
  CUSTOMER: {
    label: 'Khách hàng',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  ORGANIZER: {
    label: 'Nhà tổ chức',
    className: 'border-violet-200 bg-violet-50 text-violet-700',
  },
  STAFF: {
    label: 'Nhân viên',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  ADMIN: {
    label: 'Quản trị viên',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
};
