'use client';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  MAX_CODES_PER_VOUCHER,
  MAX_ORGANIZER_DISCOUNT_PERCENT,
} from '@/lib/constants';
import { formatCurrencyVnd } from '@/lib/format';
import type { Category } from '@/types/category';
import type {
  OrganizerEventVoucherSummary,
  VoucherDiscountType,
  VoucherVisibility,
} from '@/types/voucher';

export interface SimpleEventOption {
  id: number;
  title: string;
}

export function VoucherBasicInfoSection({
  mode,
  isCoreLocked,
  code,
  name,
  visibility,
  eventId,
  categoryId,
  organizerEvents,
  platformEvents,
  categories,
  onCodeChange,
  onNameChange,
  onVisibilityChange,
  onEventIdChange,
  onCategoryIdChange,
}: {
  mode: 'ORGANIZER' | 'PLATFORM';
  isCoreLocked: boolean;
  code: string;
  name: string;
  visibility: VoucherVisibility;
  eventId: string;
  categoryId: string;
  organizerEvents: OrganizerEventVoucherSummary[];
  platformEvents: SimpleEventOption[];
  categories: Category[];
  onCodeChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onVisibilityChange: (value: VoucherVisibility) => void;
  onEventIdChange: (value: string) => void;
  onCategoryIdChange: (value: string) => void;
}) {
  const selectedEventLabel =
    eventId === 'ALL'
      ? mode === 'ORGANIZER'
        ? 'Tất cả sự kiện của tôi'
        : 'Tất cả sự kiện trên sàn'
      : ((mode === 'ORGANIZER' ? organizerEvents : platformEvents).find(
          (ev) => String(ev.id) === eventId,
        )?.title ?? 'Chọn sự kiện');

  const selectedCategoryLabel =
    categoryId === 'ALL'
      ? 'Tất cả danh mục'
      : (categories.find((c) => String(c.id) === categoryId)?.name ??
        'Chọn danh mục');

  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-foreground">
        Thông tin cơ bản
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="voucher-code">
            Mã / Tiền tố <span className="text-destructive">*</span>
          </Label>
          <Input
            id="voucher-code"
            value={code}
            disabled={isCoreLocked}
            onChange={(e) => onCodeChange(e.target.value.toUpperCase())}
            placeholder="EARLY20"
            className="font-mono uppercase"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="voucher-name">
            Tên chương trình <span className="text-destructive">*</span>
          </Label>
          <Input
            id="voucher-name"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
            placeholder="Ưu đãi mua sớm 20%"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label>Chế độ hiển thị</Label>
          <Select
            value={visibility}
            onValueChange={(val) =>
              onVisibilityChange((val as VoucherVisibility) ?? 'PUBLIC')
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {visibility === 'PUBLIC' ? 'Công khai' : 'Riêng tư'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PUBLIC">Công khai</SelectItem>
              <SelectItem value="PRIVATE">Riêng tư</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>Phạm vi sự kiện</Label>
          <Select
            value={eventId}
            disabled={isCoreLocked}
            onValueChange={(val) => onEventIdChange(val ?? 'ALL')}
          >
            <SelectTrigger className="w-full">
              <SelectValue>{selectedEventLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">
                {mode === 'ORGANIZER'
                  ? 'Tất cả sự kiện của tôi'
                  : 'Tất cả sự kiện trên sàn'}
              </SelectItem>
              {(mode === 'ORGANIZER' ? organizerEvents : platformEvents).map(
                (ev) => (
                  <SelectItem key={ev.id} value={String(ev.id)}>
                    {ev.title}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
        </div>

        {mode === 'PLATFORM' ? (
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Phạm vi danh mục</Label>
            <Select
              value={categoryId}
              disabled={isCoreLocked}
              onValueChange={(val) => onCategoryIdChange(val ?? 'ALL')}
            >
              <SelectTrigger className="w-full">
                <SelectValue>{selectedCategoryLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">Tất cả danh mục</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function VoucherDiscountLimitsSection({
  mode,
  isCoreLocked,
  minUsageLimit,
  maxAllowedFixed,
  discountType,
  discountValue,
  maxDiscountAmount,
  minOrderAmount,
  usageLimit,
  onDiscountTypeChange,
  onDiscountValueChange,
  onMaxDiscountAmountChange,
  onMinOrderAmountChange,
  onUsageLimitChange,
}: {
  mode: 'ORGANIZER' | 'PLATFORM';
  isCoreLocked: boolean;
  minUsageLimit: number;
  maxAllowedFixed: number | null;
  discountType: VoucherDiscountType;
  discountValue: string;
  maxDiscountAmount: string;
  minOrderAmount: string;
  usageLimit: string;
  onDiscountTypeChange: (value: VoucherDiscountType) => void;
  onDiscountValueChange: (value: string) => void;
  onMaxDiscountAmountChange: (value: string) => void;
  onMinOrderAmountChange: (value: string) => void;
  onUsageLimitChange: (value: string) => void;
}) {
  return (
    <div className="space-y-4">
      <h2 className="text-sm font-semibold text-foreground">
        Giá trị ưu đãi &amp; giới hạn
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>
            Loại giảm giá <span className="text-destructive">*</span>
          </Label>
          <Select
            value={discountType}
            disabled={isCoreLocked}
            onValueChange={(val) =>
              onDiscountTypeChange((val as VoucherDiscountType) ?? 'PERCENT')
            }
          >
            <SelectTrigger className="w-full">
              <SelectValue>
                {discountType === 'PERCENT'
                  ? 'Theo phần trăm (%)'
                  : 'Số tiền cố định (VND)'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="PERCENT">Theo phần trăm (%)</SelectItem>
              <SelectItem value="FIXED_AMOUNT">
                Số tiền cố định (VND)
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="voucher-value">
            {discountType === 'PERCENT'
              ? `Tỷ lệ giảm (%)${mode === 'ORGANIZER' ? ` — tối đa ${MAX_ORGANIZER_DISCOUNT_PERCENT}%` : ''}`
              : 'Số tiền giảm (VND)'}{' '}
            <span className="text-destructive">*</span>
          </Label>
          <Input
            id="voucher-value"
            type="number"
            min={1}
            max={
              discountType === 'PERCENT'
                ? mode === 'ORGANIZER'
                  ? MAX_ORGANIZER_DISCOUNT_PERCENT
                  : 100
                : undefined
            }
            step={discountType === 'PERCENT' ? 1 : 1000}
            value={discountValue}
            disabled={isCoreLocked}
            onChange={(e) => onDiscountValueChange(e.target.value)}
            required
          />
          {mode === 'ORGANIZER' &&
          discountType === 'FIXED_AMOUNT' &&
          maxAllowedFixed !== null ? (
            <p className="text-xs text-muted-foreground">
              Tối đa {formatCurrencyVnd(maxAllowedFixed)} (50% vé thấp nhất).
            </p>
          ) : null}
        </div>

        {discountType === 'PERCENT' ? (
          <div className="space-y-1.5">
            <Label htmlFor="voucher-max-discount">
              Mức giảm tối đa (VND) <span className="text-destructive">*</span>
            </Label>
            <Input
              id="voucher-max-discount"
              type="number"
              min={1000}
              step={1000}
              value={maxDiscountAmount}
              disabled={isCoreLocked}
              onChange={(e) => onMaxDiscountAmountChange(e.target.value)}
              required
            />
          </div>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="voucher-min-order">Đơn tối thiểu (VND)</Label>
          <Input
            id="voucher-min-order"
            type="number"
            min={0}
            step={1000}
            value={minOrderAmount}
            onChange={(e) => onMinOrderAmountChange(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="voucher-usage-limit">
            Số lượng mã phát hành <span className="text-destructive">*</span>
          </Label>
          <Input
            id="voucher-usage-limit"
            type="number"
            min={minUsageLimit}
            max={MAX_CODES_PER_VOUCHER}
            value={usageLimit}
            onChange={(e) => onUsageLimitChange(e.target.value)}
            required
          />
          <p className="text-xs text-muted-foreground">
            1 mã = 1 tài khoản dùng. Nhập 1 giữ nguyên mã, nhập nhiều hơn sẽ tự
            sinh mã riêng.
          </p>
        </div>
      </div>
    </div>
  );
}
