'use client';

import {
  AlertTriangle,
  ArrowRight,
  CreditCard,
  KeyRound,
  ScanLine,
  ShieldAlert,
  UserX,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
} from 'recharts';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { formatDateTime } from '@/lib/format';
import type {
  AdminDashboardOverview,
  SecurityEventType,
  SecurityLogItem,
  SecurityLogSeverity,
} from '@/types/dashboard';

export const SECURITY_EVENT_LABELS: Record<SecurityEventType, string> = {
  LOGIN_FAILED: 'Đăng nhập thất bại',
  ORDER_CANCELLED: 'Hủy đơn hàng',
  SUSPICIOUS_CANCEL_SPIKE: 'Hủy đơn bất thường',
  PAYMENT_FAILED: 'Lỗi thanh toán / Webhook',
  CHECKIN_DUPLICATE: 'Quét trùng vé QR',
  CHECKIN_INVALID: 'Vé QR không hợp lệ',
};

export const SEVERITY_BADGE_CLASSES: Record<SecurityLogSeverity, string> = {
  INFO: 'border-sky-200 bg-sky-50 text-sky-700',
  WARNING: 'border-amber-200 bg-amber-50 text-amber-700',
  CRITICAL: 'border-rose-200 bg-rose-50 text-rose-700',
};

const ORDER_HEALTH_CONFIG = {
  paidOrders: { label: 'Thành công', color: '#059669' },
  cancelledOrders: { label: 'Đã hủy', color: '#DC2626' },
  cancelRate: { label: 'Tỷ lệ hủy (%)', color: '#4F46E5' },
} satisfies ChartConfig;

const SECURITY_TYPE_CONFIG = {
  count: { label: 'Số lần ghi nhận', color: 'var(--chart-2)' },
} satisfies ChartConfig;

interface AdminOperationalSafetyProps {
  overview: AdminDashboardOverview;
}

export function AdminOperationalSafety({
  overview,
}: AdminOperationalSafetyProps) {
  const [selectedAlert, setSelectedAlert] =
    React.useState<SecurityLogItem | null>(null);

  const { safety, orderHealthChart } = overview;
  const qrAnomalies =
    safety.duplicateCheckinsCount + safety.invalidCheckinsCount;
  const hasCriticalRisk =
    safety.cancelRate >= 20 ||
    safety.suspiciousUsers.length > 0 ||
    safety.duplicateCheckinsCount > 0 ||
    safety.failedLoginsCount >= 5;

  const securityTypeChartData = safety.securityByType.map((item) => ({
    ...item,
    label: SECURITY_EVENT_LABELS[item.eventType] ?? item.eventType,
    fill:
      item.severity === 'CRITICAL'
        ? '#DC2626'
        : item.severity === 'WARNING'
          ? '#D97706'
          : '#3B82F6',
  }));

  return (
    <div className="space-y-5">
      {hasCriticalRisk ? (
        <Alert
          variant="destructive"
          className="border-rose-200 bg-rose-50/70 text-rose-900"
        >
          <ShieldAlert className="size-4 text-rose-600" />
          <AlertTitle className="font-semibold">
            Phát hiện tín hiệu rủi ro vận hành cần kiểm tra
          </AlertTitle>
          <AlertDescription className="text-rose-800">
            Hệ thống ghi nhận tỷ lệ hủy đơn {safety.cancelRate}%,{' '}
            {safety.failedLoginsCount} lần đăng nhập thất bại, {qrAnomalies} sự
            cố quét mã QR và {safety.suspiciousUsers.length} tài khoản hủy nhiều
            đơn trong {overview.days} ngày qua.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="border-emerald-200 bg-emerald-50/70 text-emerald-900">
          <ShieldAlert className="size-4 text-emerald-600" />
          <AlertTitle className="font-semibold">
            Vận hành an toàn &amp; ổn định
          </AlertTitle>
          <AlertDescription className="text-emerald-800">
            Không phát hiện bất thường nghiêm trọng về tỷ lệ hủy đơn, thanh toán
            hay gian lận soát vé QR trong {overview.days} ngày qua.
          </AlertDescription>
        </Alert>
      )}

      {/* 4 KPI Cards chuẩn shadcn dashboard-01 */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>Tỷ lệ hủy đơn</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums">
              {safety.cancelRate}%
            </CardTitle>
            <CardAction>
              <Badge
                variant="outline"
                className={
                  safety.cancelRate >= 20
                    ? SEVERITY_BADGE_CLASSES.CRITICAL
                    : safety.cancelRate >= 10
                      ? SEVERITY_BADGE_CLASSES.WARNING
                      : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }
              >
                <AlertTriangle className="size-3" />
                {safety.cancelRate >= 20
                  ? 'Cao'
                  : safety.cancelRate >= 10
                    ? 'Theo dõi'
                    : 'Ổn định'}
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="text-xs text-muted-foreground">
            Tỷ lệ không hoàn tất thanh toán: {safety.paymentFailureRate}%
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Lỗi thanh toán / Webhook</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums">
              {safety.paymentFailedCount}
            </CardTitle>
            <CardAction>
              <Badge
                variant="outline"
                className={
                  safety.paymentFailedCount > 0
                    ? SEVERITY_BADGE_CLASSES.WARNING
                    : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                }
              >
                <CreditCard className="size-3" />
                Payment
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="text-xs text-muted-foreground">
            Sự cố webhook hoặc chuyển khoản thiếu tiền
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Đăng nhập thất bại</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums">
              {safety.failedLoginsCount}
            </CardTitle>
            <CardAction>
              <Badge
                variant="outline"
                className={
                  safety.failedLoginsCount >= 5
                    ? SEVERITY_BADGE_CLASSES.CRITICAL
                    : SEVERITY_BADGE_CLASSES.INFO
                }
              >
                <KeyRound className="size-3" />
                Auth
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="text-xs text-muted-foreground">
            Theo dõi dấu hiệu dò mật khẩu / brute-force
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription>Bất thường Check-in QR</CardDescription>
            <CardTitle className="text-2xl font-bold tabular-nums">
              {qrAnomalies}
            </CardTitle>
            <CardAction>
              <Badge
                variant="outline"
                className={
                  safety.duplicateCheckinsCount > 0
                    ? SEVERITY_BADGE_CLASSES.CRITICAL
                    : SEVERITY_BADGE_CLASSES.INFO
                }
              >
                <ScanLine className="size-3" />
                {safety.duplicateCheckinsCount} trùng
              </Badge>
            </CardAction>
          </CardHeader>
          <CardFooter className="text-xs text-muted-foreground">
            {safety.duplicateCheckinsCount} quét trùng •{' '}
            {safety.invalidCheckinsCount} mã không hợp lệ
          </CardFooter>
        </Card>
      </div>

      {/* 2 Biểu đồ giám sát an toàn */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="border-b">
            <CardTitle className="text-base">
              Trạng thái đơn hàng &amp; Tỷ lệ hủy theo ngày
            </CardTitle>
            <CardDescription>
              So sánh đơn thành công, đơn hủy và đường tỷ lệ hủy (%) theo từng
              ngày.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            <ChartContainer
              config={ORDER_HEALTH_CONFIG}
              className="h-72 w-full"
            >
              <ComposedChart data={orderHealthChart}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tickFormatter={(v: string) => v.slice(5)}
                />
                <YAxis
                  yAxisId="left"
                  tickLine={false}
                  axisLine={false}
                  width={36}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tickLine={false}
                  axisLine={false}
                  width={42}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(label) => `Ngày ${String(label)}`}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar
                  yAxisId="left"
                  dataKey="paidOrders"
                  stackId="orders"
                  fill="var(--color-paidOrders)"
                  radius={[0, 0, 0, 0]}
                />
                <Bar
                  yAxisId="left"
                  dataKey="cancelledOrders"
                  stackId="orders"
                  fill="var(--color-cancelledOrders)"
                  radius={[4, 4, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="cancelRate"
                  stroke="var(--color-cancelRate)"
                  strokeWidth={2}
                  dot={false}
                />
              </ComposedChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-base">
              Phân loại sự cố an toàn
            </CardTitle>
            <CardDescription>
              Thống kê theo nhóm sự kiện ghi nhận trong {overview.days} ngày.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {securityTypeChartData.length === 0 ? (
              <p className="py-20 text-center text-xs text-muted-foreground">
                Chưa có sự cố bảo mật nào được ghi nhận.
              </p>
            ) : (
              <ChartContainer
                config={SECURITY_TYPE_CONFIG}
                className="h-72 w-full"
              >
                <BarChart
                  data={securityTypeChartData}
                  layout="vertical"
                  margin={{ left: 8, right: 16 }}
                >
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    width={118}
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {securityTypeChartData.map((entry) => (
                      <Cell key={entry.eventType} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bảng tài khoản hủy bất thường + Nhật ký cảnh báo mới nhất */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserX className="size-4 text-rose-600" />
              Tài khoản hủy đơn bất thường
            </CardTitle>
            <CardDescription>
              Người dùng hủy từ 2 đơn trở lên trong {overview.days} ngày qua.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {safety.suspiciousUsers.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted-foreground">
                Không có tài khoản nào hủy nhiều đơn bất thường.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Tài khoản</TableHead>
                      <TableHead className="text-right">Tổng đơn</TableHead>
                      <TableHead className="text-right">Đã hủy</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {safety.suspiciousUsers.map((u) => (
                      <TableRow key={u.userId}>
                        <TableCell>
                          <p className="font-medium">{u.fullName}</p>
                          <p className="text-xs text-muted-foreground">
                            {u.email}
                          </p>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {u.totalOrders}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge
                            variant="outline"
                            className={SEVERITY_BADGE_CLASSES.CRITICAL}
                          >
                            {u.cancelledCount} đơn
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-base">
              Cảnh báo vận hành gần nhất
            </CardTitle>
            <CardDescription>
              Bấm vào từng dòng để xem chi tiết nhanh bằng Drawer.
            </CardDescription>
            <CardAction>
              <Link
                href="/admin/logs"
                className={buttonVariants({
                  variant: 'outline',
                  size: 'xs',
                  className: 'gap-1',
                })}
              >
                Toàn bộ log
                <ArrowRight className="size-3" />
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent className="pt-4">
            {safety.recentAlerts.length === 0 ? (
              <p className="py-10 text-center text-xs text-muted-foreground">
                Chưa có bản ghi cảnh báo nào.
              </p>
            ) : (
              <div className="space-y-2">
                {safety.recentAlerts.slice(0, 6).map((alert) => (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => setSelectedAlert(alert)}
                    className="flex w-full items-start justify-between gap-3 rounded-lg border border-border p-2.5 text-left transition-colors hover:bg-muted/60"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className={SEVERITY_BADGE_CLASSES[alert.severity]}
                        >
                          {alert.severity}
                        </Badge>
                        <span className="text-xs font-semibold">
                          {SECURITY_EVENT_LABELS[alert.eventType] ??
                            alert.eventType}
                        </span>
                      </div>
                      <p className="line-clamp-1 text-xs text-muted-foreground">
                        {alert.detail}
                      </p>
                    </div>
                    <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">
                      {formatDateTime(alert.createdAt)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* shadcn Sheet Drill-down chi tiết cảnh báo */}
      <Sheet
        open={Boolean(selectedAlert)}
        onOpenChange={(open) => {
          if (!open) setSelectedAlert(null);
        }}
      >
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader className="border-b">
            <SheetTitle>Chi tiết Cảnh báo An toàn</SheetTitle>
            <SheetDescription>
              Thông tin sự kiện được ghi nhận tự động trong bảng nhật ký bảo
              mật.
            </SheetDescription>
          </SheetHeader>

          {selectedAlert ? (
            <div className="space-y-4 p-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="outline"
                  className={SEVERITY_BADGE_CLASSES[selectedAlert.severity]}
                >
                  {selectedAlert.severity}
                </Badge>
                <Badge variant="secondary">
                  {SECURITY_EVENT_LABELS[selectedAlert.eventType] ??
                    selectedAlert.eventType}
                </Badge>
              </div>

              <div className="space-y-2 rounded-lg border border-border bg-muted/30 p-3">
                <p className="text-xs font-medium text-muted-foreground">
                  Mô tả chi tiết
                </p>
                <p className="text-sm text-foreground">
                  {selectedAlert.detail}
                </p>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-lg border border-border p-2.5">
                  <dt className="text-muted-foreground">Thời gian</dt>
                  <dd className="mt-0.5 font-medium">
                    {formatDateTime(selectedAlert.createdAt)}
                  </dd>
                </div>
                <div className="rounded-lg border border-border p-2.5">
                  <dt className="text-muted-foreground">Mã mục tiêu</dt>
                  <dd className="mt-0.5 font-mono font-medium">
                    {selectedAlert.targetCode || '—'}
                  </dd>
                </div>
                <div className="col-span-2 rounded-lg border border-border p-2.5">
                  <dt className="text-muted-foreground">Email liên quan</dt>
                  <dd className="mt-0.5 font-medium">
                    {selectedAlert.actorEmail || 'Không xác định'}
                  </dd>
                </div>
              </dl>

              <Link
                href="/admin/logs"
                className={buttonVariants({
                  className: 'w-full justify-center gap-1.5',
                })}
              >
                Mở trang Nhật ký An toàn đầy đủ
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
