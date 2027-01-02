import type { UserRole } from '@/types/auth';
import type { BannerBookingStatus, BannerFilterGroup } from '@/types/banner';
import type { ComplaintStatus } from '@/types/complaint';
import type { StaffReportStatus } from '@/types/staff-report';
import type {
  SecurityEventType,
  SecurityLogSeverity,
} from '@/types/dashboard';
import type {
  AdminEventTabKey,
  EventStatus,
  PublicEventPhase,
} from '@/types/event';
import type { OrderStatus } from '@/types/order';
import type { EventPayoutState } from '@/types/payout';
import type { TicketStatus } from '@/types/ticket';
import type {
  VoucherCodeStatus,
  VoucherIssuerType,
  VoucherStatus,
  VoucherVisibility,
} from '@/types/voucher';

const MAX_LONG_TEXT_WORDS = 5000;
export const MAX_ORGANIZATION_BIO_WORDS = MAX_LONG_TEXT_WORDS;
export const MAX_EVENT_DESCRIPTION_WORDS = MAX_LONG_TEXT_WORDS;
export const MAX_CATEGORY_DESCRIPTION_WORDS = MAX_LONG_TEXT_WORDS;
export const MAX_HOTLINE_LENGTH = 20;
export const HOTLINE_REGEX = /^(?=(?:\D*\d){6})[0-9+\-\s().]{6,20}$/;
export const SEARCH_DEBOUNCE_MS = 300;
export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;
export const ADMIN_LOGS_PAGE_SIZE = 15;
export const DEFAULT_PUBLIC_EVENTS_PAGE_SIZE = 9;

export const PUBLIC_EVENT_PHASE_OPTIONS: readonly {
  value: 'ALL' | PublicEventPhase;
  label: string;
}[] = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'UPCOMING', label: 'Chưa diễn ra' },
  { value: 'ONGOING', label: 'Đang diễn ra' },
  { value: 'ENDED', label: 'Đã kết thúc' },
];
export const MAX_UPLOAD_IMAGE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_UPLOAD_IMAGE_TYPES = new Set([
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
    className: 'border-orange-200 bg-orange-50 text-orange-700',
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
  value: AdminEventTabKey;
  label: string;
  description: string;
}[] = [
  {
    value: 'PENDING_APPROVAL',
    label: 'Chờ duyệt',
    description: 'Danh sách sự kiện mới gửi lên đang chờ Admin kiểm duyệt.',
  },
  {
    value: 'ACTIVE',
    label: 'Đang hoạt động',
    description: 'Các sự kiện đã duyệt chưa bắt đầu hoặc đang diễn ra.',
  },
  {
    value: 'FINISHED',
    label: 'Đã kết thúc',
    description:
      'Các sự kiện đã qua thời gian kết thúc. Theo dõi giải ngân tại mục Giải ngân.',
  },
  {
    value: 'REJECTED',
    label: 'Từ chối',
    description: 'Danh sách sự kiện đã bị từ chối kèm lý do.',
  },
];

export const ORDER_STATUS_DISPLAY: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: 'Chờ thanh toán',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  PAID: {
    label: 'Đã thanh toán',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  CANCELLED: {
    label: 'Đã hủy',
    className: 'border-slate-200 bg-slate-50 text-slate-700',
  },
  EXPIRED: {
    label: 'Hết hạn',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
};

export const ORDER_FILTER_TABS: readonly {
  value: 'ALL' | Extract<OrderStatus, 'PENDING' | 'PAID' | 'CANCELLED'>;
  label: string;
}[] = [
  { value: 'ALL', label: 'Tất cả' },
  { value: 'PENDING', label: 'Chờ thanh toán' },
  { value: 'PAID', label: 'Đã thanh toán' },
  { value: 'CANCELLED', label: 'Đã hủy' },
];

export const QR_DIALOG_SIZE = 232;
export const PAYMENT_POLL_INTERVAL_MS = 3000;
export const QR_SCANNER_ELEMENT_ID = 'qr-check-in-reader';
export const QR_SCAN_COOLDOWN_MS = 2000;

export const PAYOUT_DELAY_DAYS = 7;

export const EVENT_PHASE_OPTIONS: readonly {
  value: 'UPCOMING' | 'ONGOING' | 'ENDED' | 'PAYOUT_READY';
  label: string;
  className: string;
}[] = [
  {
    value: 'UPCOMING',
    label: 'Chưa bắt đầu',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  {
    value: 'ONGOING',
    label: 'Đang diễn ra',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  {
    value: 'ENDED',
    label: 'Chưa đến hạn',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  {
    value: 'PAYOUT_READY',
    label: 'Sẵn sàng giải ngân',
    className: 'border-primary/30 bg-accent text-primary',
  },
];

export const DASHBOARD_DATE_PRESETS: readonly {
  value:
    | 'today'
    | 'yesterday'
    | '7d'
    | '30d'
    | 'this_month'
    | 'this_year'
    | 'custom';
  label: string;
}[] = [
  { value: 'today', label: 'Hôm nay' },
  { value: 'yesterday', label: 'Hôm qua' },
  { value: '7d', label: '7 ngày qua' },
  { value: '30d', label: '30 ngày qua' },
  { value: 'this_month', label: 'Tháng này' },
  { value: 'this_year', label: 'Năm nay' },
  { value: 'custom', label: 'Tùy chọn...' },
];

export const DASHBOARD_CHART_COLORS = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
] as const;

export const TICKET_STATUS_DISPLAY: Record<
  TicketStatus,
  { label: string; className: string }
> = {
  VALID: {
    label: 'Còn hiệu lực',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  USED: {
    label: 'Đã sử dụng',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  CANCELLED: {
    label: 'Đã hủy',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
};

export const SECURITY_EVENT_LABELS: Record<SecurityEventType, string> = {
  LOGIN_FAILED: 'Đăng nhập thất bại',
  ORDER_CANCELLED: 'Hủy đơn hàng',
  SUSPICIOUS_CANCEL_SPIKE: 'Hủy đơn bất thường',
  PAYMENT_FAILED: 'Lỗi thanh toán / Webhook',
  CHECKIN_DUPLICATE: 'Quét trùng vé QR',
  CHECKIN_INVALID: 'Vé QR không hợp lệ',
  VOUCHER_ABUSE: 'Bất thường mã giảm giá',
};

export const SEVERITY_BADGE_CLASSES: Record<SecurityLogSeverity, string> = {
  INFO: 'border-sky-200 bg-sky-50 text-sky-700',
  WARNING: 'border-amber-200 bg-amber-50 text-amber-700',
  CRITICAL: 'border-rose-200 bg-rose-50 text-rose-700',
};

export const SECURITY_LOG_EVENT_TYPE_OPTIONS: readonly {
  value: 'ALL' | SecurityEventType;
  label: string;
}[] = [
  { value: 'ALL', label: 'Tất cả loại sự cố' },
  { value: 'LOGIN_FAILED', label: SECURITY_EVENT_LABELS.LOGIN_FAILED },
  {
    value: 'SUSPICIOUS_CANCEL_SPIKE',
    label: SECURITY_EVENT_LABELS.SUSPICIOUS_CANCEL_SPIKE,
  },
  { value: 'ORDER_CANCELLED', label: SECURITY_EVENT_LABELS.ORDER_CANCELLED },
  { value: 'PAYMENT_FAILED', label: SECURITY_EVENT_LABELS.PAYMENT_FAILED },
  {
    value: 'CHECKIN_DUPLICATE',
    label: SECURITY_EVENT_LABELS.CHECKIN_DUPLICATE,
  },
  { value: 'CHECKIN_INVALID', label: SECURITY_EVENT_LABELS.CHECKIN_INVALID },
  { value: 'VOUCHER_ABUSE', label: SECURITY_EVENT_LABELS.VOUCHER_ABUSE },
];

export const MAX_ORGANIZER_DISCOUNT_PERCENT = 50;
export const MAX_CODES_PER_VOUCHER = 1000;

export const VOUCHER_CODE_STATUS_DISPLAY: Record<
  VoucherCodeStatus,
  { label: string; className: string }
> = {
  AVAILABLE: {
    label: 'Chưa dùng',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  RESERVED: {
    label: 'Đang giữ chỗ',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  USED: {
    label: 'Đã sử dụng',
    className: 'border-slate-200 bg-slate-50 text-slate-700',
  },
};

export const VOUCHER_STATUS_DISPLAY: Record<
  VoucherStatus,
  { label: string; className: string }
> = {
  PENDING_APPROVAL: {
    label: 'Chờ duyệt',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  ACTIVE: {
    label: 'Đang hoạt động',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  PAUSED: {
    label: 'Tạm dừng',
    className: 'border-slate-200 bg-slate-50 text-slate-700',
  },
  REJECTED: {
    label: 'Từ chối',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  LOCKED_BY_ADMIN: {
    label: 'Bị khóa',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
};

export const VOUCHER_VISIBILITY_DISPLAY: Record<
  VoucherVisibility,
  { label: string; className: string }
> = {
  PUBLIC: {
    label: 'Công khai',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  PRIVATE: {
    label: 'Riêng tư',
    className: 'border-slate-200 bg-slate-50 text-slate-700',
  },
};

export const VOUCHER_ISSUER_DISPLAY: Record<
  VoucherIssuerType,
  { label: string; className: string }
> = {
  PLATFORM: {
    label: 'Voucher Sàn',
    className: 'border-primary/30 bg-accent text-primary',
  },
  ORGANIZER: {
    label: 'Voucher BTC',
    className: 'border-orange-200 bg-cta-soft text-cta-soft-foreground',
  },
};

export const SECURITY_LOG_SEVERITY_OPTIONS: readonly {
  value: 'ALL' | SecurityLogSeverity;
  label: string;
}[] = [
  { value: 'ALL', label: 'Tất cả mức độ' },
  { value: 'CRITICAL', label: 'CRITICAL (Nghiêm trọng)' },
  { value: 'WARNING', label: 'WARNING (Cảnh báo)' },
  { value: 'INFO', label: 'INFO (Thông tin)' },
];

export const MIN_COMPLAINT_TITLE_LENGTH = 2;
export const MAX_COMPLAINT_TITLE_LENGTH = 150;
export const MIN_COMPLAINT_CONTENT_LENGTH = 10;
export const MAX_COMPLAINT_CONTENT_LENGTH = 2000;
export const MAX_COMPLAINT_REPLY_LENGTH = 2000;

export const COMPLAINT_STATUS_DISPLAY: Record<
  ComplaintStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: 'Chờ xử lý',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  PROCESSING: {
    label: 'Đang xử lý',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  RESOLVED: {
    label: 'Hoàn thành xử lý',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
};

export const BANNER_DURATION_DAYS = 7;

export const BANNER_BOOKING_STATUS_DISPLAY: Record<
  BannerBookingStatus,
  { label: string; className: string }
> = {
  PENDING_APPROVAL: {
    label: 'Chờ duyệt',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  PENDING_PAYMENT: {
    label: 'Chờ thanh toán',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  ACTIVE: {
    label: 'Đang hiển thị',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  REJECTED: {
    label: 'Từ chối',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  CANCELLED: {
    label: 'Đã hủy',
    className: 'border-slate-200 bg-slate-50 text-slate-700',
  },
  EXPIRED: {
    label: 'Đã kết thúc',
    className: 'border-slate-200 bg-slate-50 text-slate-700',
  },
};

export const BANNER_FILTER_TABS: readonly {
  value: BannerFilterGroup;
  label: string;
}[] = [
  { value: 'PENDING_APPROVAL', label: 'Chờ duyệt' },
  { value: 'PENDING_PAYMENT', label: 'Chờ thanh toán' },
  { value: 'ACTIVE', label: 'Đang hiển thị' },
  { value: 'HISTORY', label: 'Lịch sử' },
];

export const MIN_STAFF_REPORT_NOTE_LENGTH = 2;
export const MAX_STAFF_REPORT_NOTE_LENGTH = 2000;
export const MAX_STAFF_REPORT_REPLY_LENGTH = 2000;

export const STAFF_REPORT_STATUS_DISPLAY: Record<
  StaffReportStatus,
  { label: string; className: string }
> = {
  OPEN: {
    label: 'Chờ kiểm tra',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  IN_PROGRESS: {
    label: 'Đang xử lý',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  RESOLVED: {
    label: 'Đã xử lý',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
};

export const PAYOUT_STATE_DISPLAY: Record<
  EventPayoutState,
  { label: string; className: string }
> = {
  NO_REVENUE: {
    label: 'Chưa phát sinh doanh thu',
    className: '',
  },
  NOT_DUE: {
    label: 'Chưa đến hạn',
    className: '',
  },
  DUE: {
    label: 'Chờ giải ngân',
    className: 'border-primary/30 bg-accent text-primary',
  },
  PAID: {
    label: 'Đã giải ngân',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
};
