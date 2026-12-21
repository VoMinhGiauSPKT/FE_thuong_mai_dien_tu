import type { UserRole } from '@/types/auth';
import type { AdminEventTabStatus, EventStatus } from '@/types/event';

export const MAX_LONG_TEXT_WORDS = 5000;
export const MAX_ORGANIZATION_BIO_WORDS = MAX_LONG_TEXT_WORDS;
export const MAX_EVENT_DESCRIPTION_WORDS = MAX_LONG_TEXT_WORDS;
export const MAX_CATEGORY_DESCRIPTION_WORDS = MAX_LONG_TEXT_WORDS;
export const SEARCH_DEBOUNCE_MS = 300;
export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_PUBLIC_EVENTS_PAGE_SIZE = 9;
export const MAX_BANNER_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_BANNER_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);
export const DEFAULT_MAP_CENTER: [number, number] = [10.7769, 106.7009];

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

export const EVENT_STATUS_DISPLAY: Record<
  EventStatus,
  { label: string; className: string }
> = {
  PENDING_APPROVAL: {
    label: 'Chờ duyệt',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  PUBLISHED: {
    label: 'Đã đăng',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  REJECTED: {
    label: 'Từ chối',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  COMPLETED: {
    label: 'Đã kết thúc',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
};

export const ADMIN_EVENT_TABS: readonly {
  value: AdminEventTabStatus;
  label: string;
  description: string;
}[] = [
  {
    value: 'PENDING_APPROVAL',
    label: 'Chờ duyệt',
    description: 'Danh sách sự kiện mới gửi lên đang chờ Admin kiểm duyệt.',
  },
  {
    value: 'PUBLISHED',
    label: 'Đã đăng',
    description: 'Danh sách sự kiện đã được phê duyệt và hiển thị công khai.',
  },
  {
    value: 'REJECTED',
    label: 'Từ chối',
    description: 'Danh sách sự kiện đã bị từ chối kèm lý do.',
  },
];
