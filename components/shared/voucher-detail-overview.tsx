'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type * as React from 'react';
import { VoucherUsageProgress } from '@/components/shared/voucher-usage-progress';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  VOUCHER_ISSUER_DISPLAY,
  VOUCHER_STATUS_DISPLAY,
  VOUCHER_VISIBILITY_DISPLAY,
} from '@/lib/constants';
import { formatCurrencyVnd, formatDateTime } from '@/lib/format';
import type { Voucher } from '@/types/voucher';

interface VoucherDetailOverviewProps {
  voucher: Voucher;
  backHref: string;
  headerActions?: React.ReactNode;
  codesSection?: React.ReactNode;
}

function InfoRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border/60 py-2.5 text-sm last:border-b-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-foreground">{value}</span>
    </div>
  );
}

export function VoucherDetailOverview({
  voucher,
  backHref,
  headerActions,
  codesSection,
}: VoucherDetailOverviewProps) {
  const statusCfg = VOUCHER_STATUS_DISPLAY[voucher.status];
  const issuerCfg = VOUCHER_ISSUER_DISPLAY[voucher.issuerType];
  const visCfg = VOUCHER_VISIBILITY_DISPLAY[voucher.visibility];

  const scopeLabel = voucher.event
    ? voucher.event.title
    : voucher.category
      ? `Danh mục: ${voucher.category.name}`
      : voucher.issuerType === 'PLATFORM'
        ? 'Toàn sàn'
        : 'Tất cả sự kiện của nhà tổ chức';

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href={backHref}
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground hover:text-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            Quay lại danh sách
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-primary">
              {voucher.code}
            </h1>
            <Badge variant="outline" className={statusCfg.className}>
              {statusCfg.label}
            </Badge>
            <Badge variant="outline" className={issuerCfg.className}>
              {issuerCfg.label}
            </Badge>
            <Badge variant="outline" className={visCfg.className}>
              {visCfg.label}
            </Badge>
          </div>

          <p className="text-sm text-muted-foreground">{voucher.name}</p>
        </div>

        {headerActions ? (
          <div className="flex flex-wrap items-center gap-2">{headerActions}</div>
        ) : null}
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle className="text-base">Cấu hình ưu đãi</CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <InfoRow
              label="Mức giảm"
              value={
                voucher.discountType === 'PERCENT'
                  ? `Giảm ${voucher.discountValue}%${voucher.maxDiscountAmount ? ` (tối đa ${formatCurrencyVnd(voucher.maxDiscountAmount)})` : ''}`
                  : `Giảm ${formatCurrencyVnd(voucher.discountValue)}`
              }
            />
            <InfoRow
              label="Đơn tối thiểu"
              value={
                voucher.minOrderAmount > 0
                  ? formatCurrencyVnd(voucher.minOrderAmount)
                  : 'Không yêu cầu'
              }
            />
            <InfoRow label="Phạm vi áp dụng" value={scopeLabel} />
            {voucher.organizer ? (
              <InfoRow
                label="Nhà tổ chức"
                value={
                  voucher.organizer.organizationName ||
                  voucher.organizer.fullName
                }
              />
            ) : null}
            <InfoRow
              label="Bắt đầu"
              value={formatDateTime(voucher.startAt)}
            />
            <InfoRow label="Kết thúc" value={formatDateTime(voucher.endAt)} />
            <InfoRow
              label="Quy tắc sử dụng"
              value="1 mã / 1 tài khoản duy nhất"
            />
            {voucher.rejectionReason ? (
              <InfoRow
                label="Lý do từ chối"
                value={
                  <span className="text-rose-700">{voucher.rejectionReason}</span>
                }
              />
            ) : null}
            {voucher.pauseReason ? (
              <InfoRow
                label="Lý do khóa / tạm dừng"
                value={
                  <span className="text-rose-700">{voucher.pauseReason}</span>
                }
              />
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-base">Sử dụng &amp; Ngân sách</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <VoucherUsageProgress
              usedCount={voucher.usedCount}
              usageLimit={voucher.usageLimit}
              className="mb-3"
            />
            <InfoRow
              label="Lượt đã giữ / dùng"
              value={
                <span className="tabular-nums">
                  {voucher.usedCount} / {voucher.usageLimit}
                </span>
              }
            />
            <InfoRow
              label="Đơn đã thanh toán"
              value={
                <span className="tabular-nums">{voucher.paidUsageCount}</span>
              }
            />
            <InfoRow
              label="Ngân sách tối đa"
              value={
                <span className="font-semibold text-cta tabular-nums">
                  {formatCurrencyVnd(voucher.estimatedMaxBudget)}
                </span>
              }
            />
            <InfoRow
              label="Đã chi thực tế"
              value={
                <span className="tabular-nums">
                  {formatCurrencyVnd(voucher.totalDiscountGranted)}
                </span>
              }
            />
            <InfoRow
              label="Ngày tạo"
              value={formatDateTime(voucher.createdAt)}
            />
          </CardContent>
        </Card>
      </div>

      {codesSection}
    </div>
  );
}
