export function formatDate(
  date: Date | string | number | undefined,
  opts: Intl.DateTimeFormatOptions = {},
): string {
  if (!date) return '';

  try {
    return new Intl.DateTimeFormat('vi-VN', {
      month: opts.month ?? 'long',
      day: opts.day ?? 'numeric',
      year: opts.year ?? 'numeric',
      ...opts,
    }).format(new Date(date));
  } catch {
    return '';
  }
}

export function formatDateTime(value?: string | Date | null): string {
  if (!value) return 'Chưa có thông tin';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Chưa có thông tin';
  return new Intl.DateTimeFormat('vi-VN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function formatCurrencyVnd(value?: number | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return '0 ₫';
  }
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(value);
}

export function formatCompactVnd(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`;
  return String(value);
}

export function toLocalDateTimeInputValue(isoString?: string | null): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const tzOffsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - tzOffsetMs).toISOString().slice(0, 16);
}

export function toTelHref(phone?: string | null): string | null {
  if (!phone) return null;
  const normalized = phone.trim().replace(/[^\d+]/g, '');
  if (!normalized) return null;
  const canonical = normalized.startsWith('+')
    ? `+${normalized.slice(1).replace(/\+/g, '')}`
    : normalized.replace(/\+/g, '');
  return canonical.length >= 6 ? `tel:${canonical}` : null;
}

export function formatEventLongDate(value?: string | Date | null): string {
  if (!value) return 'Chưa cập nhật';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật';
  return `${date.getDate()} tháng ${date.getMonth() + 1}, ${date.getFullYear()}`;
}

export function formatEventShortDate(value?: string | Date | null): string {
  if (!value) return 'Đang cập nhật';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'Đang cập nhật';
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getFullYear()}`;
}

export function formatVoucherDiscountSummary(voucher: {
  discountType: 'PERCENT' | 'FIXED_AMOUNT';
  discountValue: number;
  maxDiscountAmount: number | null;
}): { primary: string; secondary: string | null } {
  if (voucher.discountType === 'PERCENT') {
    return {
      primary: `-${voucher.discountValue}%`,
      secondary: voucher.maxDiscountAmount
        ? `Tối đa ${formatCurrencyVnd(voucher.maxDiscountAmount)}`
        : null,
    };
  }
  return {
    primary: `-${formatCurrencyVnd(voucher.discountValue)}`,
    secondary: null,
  };
}

export function formatVoucherScopeLabel(voucher: {
  event?: { title: string } | null;
  category?: { name: string } | null;
  issuerType: 'PLATFORM' | 'ORGANIZER';
}): string {
  if (voucher.event?.title) return voucher.event.title;
  if (voucher.category?.name) return `Danh mục: ${voucher.category.name}`;
  return voucher.issuerType === 'PLATFORM'
    ? 'Toàn sàn'
    : 'Tất cả sự kiện của tôi';
}

export function toPercentNumber(
  part: number,
  total: number,
  decimals = 1,
): number {
  if (total <= 0) return 0;
  return Number(((part / total) * 100).toFixed(decimals));
}

export function formatPercent(
  part: number,
  total: number,
  decimals = 1,
): string {
  return `${toPercentNumber(part, total, decimals).toFixed(decimals)}%`;
}
