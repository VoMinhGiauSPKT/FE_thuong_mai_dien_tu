'use client';

import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import {
  VoucherBasicInfoSection,
  VoucherDiscountLimitsSection,
  type SimpleEventOption,
} from '@/components/shared/voucher-form-sections';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { SessionExpiredError } from '@/lib/api';
import {
  MAX_CODES_PER_VOUCHER,
  MAX_ORGANIZER_DISCOUNT_PERCENT,
} from '@/lib/constants';
import { formatCurrencyVnd, toLocalDateTimeInputValue } from '@/lib/format';
import { vouchersService } from '@/services/vouchers.service';
import type { Category } from '@/types/category';
import type {
  OrganizerEventVoucherSummary,
  Voucher,
  VoucherDiscountType,
  VoucherVisibility,
} from '@/types/voucher';

export type { SimpleEventOption };

interface VoucherFormProps {
  mode: 'ORGANIZER' | 'PLATFORM';
  editingVoucher?: Voucher | null;
  backHref: string;
  organizerEvents?: OrganizerEventVoucherSummary[];
  platformEvents?: SimpleEventOption[];
  categories?: Category[];
}

function getDefaultDateWindow(): { startAt: string; endAt: string } {
  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return {
    startAt: toLocalDateTimeInputValue(now.toISOString()),
    endAt: toLocalDateTimeInputValue(nextMonth.toISOString()),
  };
}

export function VoucherForm({
  mode,
  editingVoucher = null,
  backHref,
  organizerEvents = [],
  platformEvents = [],
  categories = [],
}: VoucherFormProps) {
  const router = useRouter();
  const defaults = React.useMemo(() => getDefaultDateWindow(), []);
  const isEditing = Boolean(editingVoucher);
  const isCoreLocked = Boolean(editingVoucher && editingVoucher.usedCount > 0);

  const [code, setCode] = React.useState(editingVoucher?.code ?? '');
  const [name, setName] = React.useState(editingVoucher?.name ?? '');
  const [discountType, setDiscountType] = React.useState<VoucherDiscountType>(
    editingVoucher?.discountType ?? 'PERCENT',
  );
  const [discountValue, setDiscountValue] = React.useState(
    editingVoucher ? String(editingVoucher.discountValue) : '15',
  );
  const [maxDiscountAmount, setMaxDiscountAmount] = React.useState(
    editingVoucher?.maxDiscountAmount
      ? String(editingVoucher.maxDiscountAmount)
      : '100000',
  );
  const [minOrderAmount, setMinOrderAmount] = React.useState(
    editingVoucher ? String(editingVoucher.minOrderAmount) : '0',
  );
  const [usageLimit, setUsageLimit] = React.useState(
    editingVoucher ? String(editingVoucher.usageLimit) : '20',
  );
  const [visibility, setVisibility] = React.useState<VoucherVisibility>(
    editingVoucher?.visibility ?? 'PUBLIC',
  );
  const [eventId, setEventId] = React.useState<string>(
    editingVoucher?.eventId ? String(editingVoucher.eventId) : 'ALL',
  );
  const [categoryId, setCategoryId] = React.useState<string>(
    editingVoucher?.categoryId ? String(editingVoucher.categoryId) : 'ALL',
  );
  const [startAt, setStartAt] = React.useState(
    editingVoucher
      ? toLocalDateTimeInputValue(editingVoucher.startAt)
      : defaults.startAt,
  );
  const [endAt, setEndAt] = React.useState(
    editingVoucher
      ? toLocalDateTimeInputValue(editingVoucher.endAt)
      : defaults.endAt,
  );
  const [submitting, setSubmitting] = React.useState(false);

  const minPaidPriceHint = React.useMemo(() => {
    if (mode !== 'ORGANIZER') return null;
    if (eventId !== 'ALL') {
      return (
        organizerEvents.find((ev) => String(ev.id) === eventId)?.minPaidPrice ??
        null
      );
    }
    const prices = organizerEvents
      .map((ev) => ev.minPaidPrice)
      .filter((p): p is number => p !== null && p > 0);
    return prices.length > 0 ? Math.min(...prices) : null;
  }, [mode, eventId, organizerEvents]);

  const maxAllowedFixed =
    minPaidPriceHint !== null
      ? Math.floor((minPaidPriceHint * MAX_ORGANIZER_DISCOUNT_PERCENT) / 100)
      : null;

  const parsedDiscountValue = Number(discountValue) || 0;
  const parsedMaxDiscount = Number(maxDiscountAmount) || 0;
  const parsedUsageLimit = Number(usageLimit) || 0;

  const estimatedMaxBudget =
    (discountType === 'FIXED_AMOUNT'
      ? parsedDiscountValue
      : parsedMaxDiscount) * parsedUsageLimit;

  const willNeedApproval =
    mode === 'ORGANIZER' &&
    (visibility === 'PUBLIC' || editingVoucher?.visibility === 'PUBLIC');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const trimmedCode = code.trim().toUpperCase();
    const trimmedName = name.trim();
    if (!trimmedCode || !trimmedName) {
      toast.error('Vui lòng nhập đầy đủ mã voucher và tên chương trình');
      return;
    }
    if (parsedDiscountValue <= 0) {
      toast.error('Giá trị giảm phải lớn hơn 0');
      return;
    }
    if (
      mode === 'ORGANIZER' &&
      discountType === 'PERCENT' &&
      parsedDiscountValue > MAX_ORGANIZER_DISCOUNT_PERCENT
    ) {
      toast.error(
        `Không thể giảm quá ${MAX_ORGANIZER_DISCOUNT_PERCENT}% theo Nghị định 81/2018/NĐ-CP và quy định chống lách phí sàn.`,
      );
      return;
    }
    if (
      mode === 'ORGANIZER' &&
      discountType === 'FIXED_AMOUNT' &&
      maxAllowedFixed !== null &&
      parsedDiscountValue > maxAllowedFixed
    ) {
      toast.error(
        `Mức giảm cố định tối đa ${formatCurrencyVnd(maxAllowedFixed)} (50% giá vé thấp nhất) theo Nghị định 81/2018/NĐ-CP và quy định sàn.`,
      );
      return;
    }
    if (
      mode === 'PLATFORM' &&
      discountType === 'PERCENT' &&
      parsedDiscountValue > 100
    ) {
      toast.error('Tỷ lệ giảm tối đa là 100%');
      return;
    }
    if (discountType === 'PERCENT' && parsedMaxDiscount < 1000) {
      toast.error('Voucher giảm theo % cần mức giảm tối đa từ 1.000 ₫');
      return;
    }
    if (parsedUsageLimit < (editingVoucher?.usedCount || 1)) {
      toast.error(
        `Số lượng mã phải từ ${editingVoucher?.usedCount || 1} trở lên`,
      );
      return;
    }
    if (parsedUsageLimit > MAX_CODES_PER_VOUCHER) {
      toast.error(`Tối đa ${MAX_CODES_PER_VOUCHER} mã cho mỗi đợt phát hành`);
      return;
    }
    if (!startAt || !endAt) {
      toast.error('Vui lòng chọn thời gian hiệu lực');
      return;
    }
    if (new Date(startAt).getTime() >= new Date(endAt).getTime()) {
      toast.error('Thời gian kết thúc phải lớn hơn thời gian bắt đầu');
      return;
    }
    if (
      mode === 'PLATFORM' &&
      discountType === 'PERCENT' &&
      parsedDiscountValue > 50
    ) {
      toast.warning('Lưu ý Nghị định 81: mức giảm đang vượt 50%');
    }

    const payload = {
      code: trimmedCode,
      name: trimmedName,
      discountType,
      discountValue: parsedDiscountValue,
      maxDiscountAmount: discountType === 'PERCENT' ? parsedMaxDiscount : null,
      minOrderAmount: Number(minOrderAmount) || 0,
      usageLimit: parsedUsageLimit,
      visibility,
      startAt: new Date(startAt).toISOString(),
      endAt: new Date(endAt).toISOString(),
      eventId: eventId === 'ALL' ? null : Number(eventId),
      ...(mode === 'PLATFORM'
        ? { categoryId: categoryId === 'ALL' ? null : Number(categoryId) }
        : {}),
    };

    setSubmitting(true);
    try {
      const res =
        isEditing && editingVoucher
          ? mode === 'ORGANIZER'
            ? await vouchersService.updateOrganizerVoucher(
                editingVoucher.id,
                payload,
              )
            : await vouchersService.updatePlatformVoucher(
                editingVoucher.id,
                payload,
              )
          : mode === 'ORGANIZER'
            ? await vouchersService.createOrganizerVoucher(payload)
            : await vouchersService.createPlatformVoucher(payload);

      toast.success(res.message);
      router.push(
        mode === 'ORGANIZER'
          ? `/organizer/vouchers/${res.voucher.id}`
          : `/admin/vouchers/${res.voucher.id}`,
      );
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Không thể lưu voucher');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            {isEditing
              ? `Chỉnh sửa ${editingVoucher?.code}`
              : mode === 'ORGANIZER'
                ? 'Tạo voucher mới'
                : 'Tạo voucher sàn'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {mode === 'ORGANIZER'
              ? 'Giảm tối đa 50%. Mã công khai cần duyệt, mã riêng tư chạy ngay.'
              : 'Chi phí trợ giá do sàn chịu.'}
          </p>
        </div>

        <Link
          href={backHref}
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <ArrowLeft className="size-4" />
          Quay lại
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-xl border border-border bg-card p-6"
      >
        <VoucherBasicInfoSection
          mode={mode}
          isCoreLocked={isCoreLocked}
          code={code}
          name={name}
          visibility={visibility}
          eventId={eventId}
          categoryId={categoryId}
          organizerEvents={organizerEvents}
          platformEvents={platformEvents}
          categories={categories}
          onCodeChange={setCode}
          onNameChange={setName}
          onVisibilityChange={setVisibility}
          onEventIdChange={setEventId}
          onCategoryIdChange={setCategoryId}
        />

        <Separator />

        <VoucherDiscountLimitsSection
          mode={mode}
          isCoreLocked={isCoreLocked}
          minUsageLimit={editingVoucher?.usedCount || 1}
          maxAllowedFixed={maxAllowedFixed}
          discountType={discountType}
          discountValue={discountValue}
          maxDiscountAmount={maxDiscountAmount}
          minOrderAmount={minOrderAmount}
          usageLimit={usageLimit}
          onDiscountTypeChange={setDiscountType}
          onDiscountValueChange={setDiscountValue}
          onMaxDiscountAmountChange={setMaxDiscountAmount}
          onMinOrderAmountChange={setMinOrderAmount}
          onUsageLimitChange={setUsageLimit}
        />

        <Separator />

        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-foreground">
            Thời gian hiệu lực
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="voucher-start-at">
                Bắt đầu <span className="text-destructive">*</span>
              </Label>
              <Input
                id="voucher-start-at"
                type="datetime-local"
                value={startAt}
                onChange={(e) => setStartAt(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="voucher-end-at">
                Kết thúc <span className="text-destructive">*</span>
              </Label>
              <Input
                id="voucher-end-at"
                type="datetime-local"
                value={endAt}
                onChange={(e) => setEndAt(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm">
          <span className="text-muted-foreground">
            Ngân sách tối đa dự kiến
          </span>
          <span className="font-semibold text-primary tabular-nums">
            {formatCurrencyVnd(
              Number.isFinite(estimatedMaxBudget) ? estimatedMaxBudget : 0,
            )}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
          <Link
            href={backHref}
            className={buttonVariants({ variant: 'outline' })}
          >
            Hủy
          </Link>
          <Button type="submit" disabled={submitting}>
            {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
            {isEditing
              ? willNeedApproval
                ? 'Lưu & gửi duyệt lại'
                : 'Lưu thay đổi'
              : willNeedApproval
                ? 'Gửi phê duyệt'
                : 'Tạo & kích hoạt'}
          </Button>
        </div>
      </form>
    </div>
  );
}
