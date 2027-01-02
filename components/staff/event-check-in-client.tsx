'use client';

import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Loader2,
  RotateCcw,
  ScanLine,
  Ticket,
  XCircle,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { QrScannerPanel } from '@/components/staff/qr-scanner-panel';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { checkInService } from '@/services/check-in.service';
import type { EventCheckInSummary } from '@/types/check-in';

interface FeedbackState {
  kind: 'success' | 'error';
  message: string;
  ticketCode?: string;
  tierName?: string;
  buyerName?: string;
}

export function EventCheckInClient({ eventId }: { eventId: number }) {
  const isValidId = Number.isInteger(eventId) && eventId > 0;
  const [summary, setSummary] = React.useState<EventCheckInSummary | null>(
    null,
  );
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã sự kiện không hợp lệ',
  );
  const [refreshTick, setRefreshTick] = React.useState(0);

  const [manualCode, setManualCode] = React.useState('');
  const [scanning, setScanning] = React.useState(false);
  const [feedback, setFeedback] = React.useState<FeedbackState | null>(null);

  const loadSummary = React.useCallback(async () => {
    if (!isValidId) return;
    try {
      const data = await checkInService.getEventSummary(eventId);
      setSummary(data);
      setError(null);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      const msg =
        err instanceof Error
          ? err.message
          : 'Không thể tải thống kê soát vé';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [eventId, isValidId]);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function fetchInitial() {
      try {
        const data = await checkInService.getEventSummary(eventId);
        if (!ignore) {
          setSummary(data);
          setError(null);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải thống kê soát vé';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void fetchInitial();

    return () => {
      ignore = true;
    };
  }, [eventId, isValidId, refreshTick]);

  const handleCheckInCode = React.useCallback(
    async (rawCode: string) => {
      const ticketCode = rawCode.trim().toUpperCase();
      if (!ticketCode || scanning) return;

      setScanning(true);
      try {
        const res = await checkInService.scanTicket(eventId, ticketCode);
        setFeedback({
          kind: 'success',
          message: res.message,
          ticketCode: res.ticket.ticketCode,
          tierName: res.ticket.tierName,
          buyerName: res.ticket.buyerName,
        });
        setManualCode('');
        toast.success(
          `Check-in hợp lệ: ${res.ticket.tierName} - ${res.ticket.buyerName}`,
        );
        void loadSummary();
      } catch (err) {
        if (err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error ? err.message : 'Mã vé không hợp lệ';
        setFeedback({
          kind: 'error',
          message: msg,
          ticketCode,
        });
        toast.error(msg);
      } finally {
        setScanning(false);
      }
    },
    [eventId, loadSummary, scanning],
  );

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    void handleCheckInCode(manualCode);
  }

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-6 sm:px-6">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="h-28 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 text-center">
        <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-6">
          <p className="text-sm font-medium text-destructive">
            {error || 'Không tìm thấy sự kiện'}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {isValidId ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRefreshTick((t) => t + 1)}
              >
                <RotateCcw className="size-4" />
                Thử lại
              </Button>
            ) : null}
            <Link
              href="/staff/check-in"
              className={buttonVariants({ variant: 'outline', size: 'sm' })}
            >
              <ArrowLeft className="size-4" />
              Chọn sự kiện khác
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const percent =
    summary.totalTicketsSold > 0
      ? Math.min(
          100,
          Math.round(
            (summary.checkedInCount / summary.totalTicketsSold) * 100,
          ),
        )
      : 0;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6 sm:px-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/staff/check-in"
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground hover:text-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            Danh sách sự kiện soát vé
          </Link>
          <Link
            href={`/staff/reports/create?eventId=${eventId}`}
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
            })}
          >
            <ClipboardList className="size-4" />
            Gửi báo cáo / Ghi chú
          </Link>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-foreground">
          {summary.event.title}
        </h1>
      </div>

      {/* Thanh tiến độ check-in trên cùng */}
      <Card>
        <CardContent className="space-y-3 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span className="font-medium text-muted-foreground">
              Tiến độ check-in
            </span>
            <span className="font-bold text-foreground">
              {summary.checkedInCount} / {summary.totalTicketsSold} vé (
              {percent}%)
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${percent}%` }}
            />
          </div>
          {summary.tiers.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {summary.tiers.map((tier) => (
                <Badge key={tier.id} variant="secondary" className="text-xs">
                  {tier.name}: {tier.checkedInCount}/{tier.totalTicketsSold}
                </Badge>
              ))}
            </div>
          ) : null}
        </CardContent>
      </Card>

      {/* Kết quả quét trực quan (to, rõ màu) */}
      {feedback ? (
        <div
          className={`flex items-start gap-3 rounded-xl border p-4 ${
            feedback.kind === 'success'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
              : 'border-rose-300 bg-rose-50 text-rose-900'
          }`}
        >
          {feedback.kind === 'success' ? (
            <CheckCircle2 className="mt-0.5 size-7 shrink-0 text-emerald-600" />
          ) : (
            <XCircle className="mt-0.5 size-7 shrink-0 text-rose-600" />
          )}
          <div className="min-w-0 space-y-1">
            <p className="text-base font-bold">{feedback.message}</p>
            {feedback.tierName ? (
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="uppercase">{feedback.tierName}</Badge>
                {feedback.buyerName ? (
                  <span className="text-sm font-semibold">
                    {feedback.buyerName}
                  </span>
                ) : null}
              </div>
            ) : null}
            {feedback.ticketCode ? (
              <p className="font-mono text-xs opacity-80">
                Mã vé: {feedback.ticketCode}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Camera Quét QR + Nhập mã thủ công */}
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2 text-base">
            <ScanLine className="size-4 text-primary" />
            Quét mã QR / Nhập mã vé
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-4">
          <QrScannerPanel
            disabled={scanning}
            onScan={(code) => void handleCheckInCode(code)}
          />

          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <Input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              aria-label="Nhập mã vé thủ công"
              placeholder="Nhập mã vé thủ công (VD: TCK-...)"
              disabled={scanning}
              className="font-mono uppercase"
            />
            <Button type="submit" disabled={scanning || !manualCode.trim()}>
              {scanning ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Ticket className="size-4" />
              )}
              Check-in
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Lịch sử quét gần đây */}
      <Card>
        <CardHeader className="border-b">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base">Lượt check-in gần đây</CardTitle>
            <Badge variant="secondary">
              {summary.recentCheckIns.length} lượt
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="pt-4">
          {summary.recentCheckIns.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted-foreground">
              Chưa có lượt check-in nào cho sự kiện này.
            </p>
          ) : (
            <div className="space-y-2">
              {summary.recentCheckIns.slice(0, 10).map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/15 px-3 py-2 text-xs"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-foreground">
                        {item.ticketCode}
                      </span>
                      <Badge variant="outline">{item.tierName}</Badge>
                    </div>
                    <p className="text-muted-foreground">
                      Khách: {item.buyerName} · Soát bởi: {item.checkerName}
                    </p>
                  </div>
                  <span className="text-muted-foreground">
                    {item.checkedInAt ? formatDateTime(item.checkedInAt) : '—'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
