'use client';

import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { SessionExpiredError } from '@/lib/api';
import { MAX_ORGANIZER_DISCOUNT_PERCENT } from '@/lib/constants';
import { formatCurrencyVnd, toLocalDateTimeInputValue } from '@/lib/format';
import { vouchersService } from '@/services/vouchers.service';
import type { Category } from '@/types/category';
import type {
  OrganizerEventVoucherSummary,
  Voucher,
  VoucherDiscountType,
  VoucherVisibility,
} from '@/types/voucher';

export interface SimpleEventOption {
  id: number;
  title: string;
}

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
    editingVoucher ? String(editingVoucher.usageLimit) : '50',
  );
  const [perUserLimit, setPerUserLimit] = React.useState(
    editingVoucher ? String(editingVoucher.perUserLimit) : '1',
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

  const selectedOrganizerEvent = React.useMemo(() => {
    if (mode !== 'ORGANIZER' || eventId === 'ALL') return null;
    return organizerEvents.find((ev) => String(ev.id) === eventId) ?? null;
  }, [mode, eventId, organizerEvents]);

  const minPaidPriceHint = React.useMemo(() => {
    if (mode !== 'ORGANIZER') return null;
    if (selectedOrganizerEvent) return selectedOrganizerEvent.minPaidPrice;
    const prices = organizerEvents
      .map((ev) => ev.minPaidPrice)
      .filter((p): p is number => p !== null && p > 0);
    return prices.length > 0 ? Math.min(...prices) : null;
  }, [mode, selectedOrganizerEvent, organizerEvents]);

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

  const selectedEventLabel = React.useMemo(() => {
    if (eventId === 'ALL') {
      return mode === 'ORGANIZER'
        ? 'Tất cả sự kiện của tôi'
        : 'Tất cả sự kiện trên sàn';
    }
    const list = mode === 'ORGANIZER' ? organizerEvents : platformEvents;
    return list.find((ev) => String(ev.id) === eventId)?.title ?? 'Chọn sự kiện';
  }, [eventId, mode, organizerEvents, platformEvents]);

  const selectedCategoryLabel =
    categoryId === 'ALL'
      ? 'Tất cả danh mục'
      : (categories.find((c) => String(c.id) === categoryId)?.name ??
        'Chọn danh mục');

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
        `Tổng lượt dùng phải từ ${editingVoucher?.usedCount || 1} trở lên`,
      );
      return;
    }
    if ((Number(perUserLimit) || 0) < 1) {
      toast.error('Giới hạn lượt / tài khoản phải lớn hơn 0');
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
      perUserLimit: Number(perUserLimit) || 1,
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
      if (isEditing && editingVoucher) {
        const res =
          mode === 'ORGANIZER'
            ? await vouchersService.updateOrganizerVoucher(
                editingVoucher.id,
                payload,
              )
            : await vouchersService.updatePlatformVoucher(
                editingVoucher.id,
                payload,
              );
        toast.success(res.message);
        router.push(
          mode === 'ORGANIZER'
            ? `/organizer/vouchers/${res.voucher.id}`
            : `/admin/vouchers/${res.voucher.id}`,
        );
      } else {
        const res =
          mode === 'ORGANIZER'
            ? await vouchersService.createOrganizerVoucher(payload)
            : await vouchersService.createPlatformVoucher(payload);
        toast.success(res.message);
        router.push(
          mode === 'ORGANIZER'
            ? `/organizer/vouchers/${res.voucher.id}`
            : `/admin/vouchers/${res.voucher.id}`,
        );
      }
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
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-foreground">
            Thông tin cơ bản
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="voucher-code">
                Mã voucher <span className="text-destructive">*</span>
              </Label>
              <Input
                id="voucher-code"
                value={code}
                disabled={isCoreLocked}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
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
                onChange={(e) => setName(e.target.value)}
                placeholder="Ưu đãi mua sớm 20%"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Chế độ hiển thị</Label>
              <Select
                value={visibility}
                onValueChange={(val) =>
                  setVisibility((val as VoucherVisibility) ?? 'PUBLIC')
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
                onValueChange={(val) => setEventId(val ?? 'ALL')}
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
                  {(mode === 'ORGANIZER'
                    ? organizerEvents
                    : platformEvents
                  ).map((ev) => (
                    <SelectItem key={ev.id} value={String(ev.id)}>
                      {ev.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {mode === 'PLATFORM' ? (
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Phạm vi danh mục</Label>
                <Select
                  value={categoryId}
                  disabled={isCoreLocked}
                  onValueChange={(val) => setCategoryId(val ?? 'ALL')}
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

        <Separator />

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
                  setDiscountType((val as VoucherDiscountType) ?? 'PERCENT')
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
                onChange={(e) => setDiscountValue(e.target.value)}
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
                  Mức giảm tối đa (VND){' '}
                  <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="voucher-max-discount"
                  type="number"
                  min={1000}
                  step={1000}
                  value={maxDiscountAmount}
                  disabled={isCoreLocked}
                  onChange={(e) => setMaxDiscountAmount(e.target.value)}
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
                onChange={(e) => setMinOrderAmount(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="voucher-usage-limit">
                Tổng lượt dùng <span className="text-destructive">*</span>
              </Label>
              <Input
                id="voucher-usage-limit"
                type="number"
                min={editingVoucher?.usedCount || 1}
                max={100000}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="voucher-per-user">
                Lượt / tài khoản <span className="text-destructive">*</span>
              </Label>
              <Input
                id="voucher-per-user"
                type="number"
                min={1}
                max={100}
                value={perUserLimit}
                onChange={(e) => setPerUserLimit(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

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
