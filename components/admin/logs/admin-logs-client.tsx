'use client';

import { ChevronLeft, ChevronRight, RotateCcw, Search } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import {
  SECURITY_EVENT_LABELS,
  SEVERITY_BADGE_CLASSES,
} from '@/components/admin/dashboard/admin-operational-safety';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { SessionExpiredError } from '@/lib/api';
import { SEARCH_DEBOUNCE_MS } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { dashboardService } from '@/services/dashboard.service';
import type {
  SecurityEventType,
  SecurityLogItem,
  SecurityLogSeverity,
} from '@/types/dashboard';

const EVENT_TYPE_OPTIONS: readonly {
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
];

const SEVERITY_OPTIONS: readonly {
  value: 'ALL' | SecurityLogSeverity;
  label: string;
}[] = [
  { value: 'ALL', label: 'Tất cả mức độ' },
  { value: 'CRITICAL', label: 'CRITICAL (Nghiêm trọng)' },
  { value: 'WARNING', label: 'WARNING (Cảnh báo)' },
  { value: 'INFO', label: 'INFO (Thông tin)' },
];

export function AdminLogsClient() {
  const [search, setSearch] = React.useState('');
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);
  const [eventType, setEventType] = React.useState<'ALL' | SecurityEventType>(
    'ALL',
  );
  const [severity, setSeverity] = React.useState<'ALL' | SecurityLogSeverity>(
    'ALL',
  );
  const [page, setPage] = React.useState(1);

  const [logs, setLogs] = React.useState<SecurityLogItem[]>([]);
  const [meta, setMeta] = React.useState({
    total: 0,
    page: 1,
    perPage: 15,
    pageCount: 1,
  });
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let ignore = false;

    async function loadLogs() {
      setLoading(true);
      try {
        const res = await dashboardService.getSecurityLogs({
          search: debouncedSearch.trim() || undefined,
          eventType: eventType === 'ALL' ? undefined : eventType,
          severity: severity === 'ALL' ? undefined : severity,
          page,
          perPage: 15,
        });
        if (!ignore) {
          setLogs(res.data);
          setMeta(res.meta);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải nhật ký an toàn vận hành',
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadLogs();
    return () => {
      ignore = true;
    };
  }, [debouncedSearch, eventType, severity, page]);

  const eventTypeLabel =
    EVENT_TYPE_OPTIONS.find((opt) => opt.value === eventType)?.label ??
    'Tất cả loại sự cố';
  const severityLabel =
    SEVERITY_OPTIONS.find((opt) => opt.value === severity)?.label ??
    'Tất cả mức độ';
  const hasFilters =
    Boolean(search.trim()) || eventType !== 'ALL' || severity !== 'ALL';

  function handleReset() {
    setSearch('');
    setEventType('ALL');
    setSeverity('ALL');
    setPage(1);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Nhật ký An toàn &amp; Vận hành
        </h1>
        <p className="text-xs text-muted-foreground">
          Theo dõi toàn bộ sự kiện đăng nhập thất bại, hủy đơn bất thường, lỗi
          thanh toán và cảnh báo quét QR.
        </p>
      </div>

      <Card>
        <CardHeader className="border-b">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Tìm theo email, mã đơn/vé hoặc nội dung..."
                className="pl-9"
              />
            </div>

            <Select
              value={eventType}
              onValueChange={(val) => {
                setEventType((val as 'ALL' | SecurityEventType) ?? 'ALL');
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full md:w-52">
                <SelectValue>{eventTypeLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {EVENT_TYPE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={severity}
              onValueChange={(val) => {
                setSeverity((val as 'ALL' | SecurityLogSeverity) ?? 'ALL');
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full md:w-48">
                <SelectValue>{severityLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {SEVERITY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {hasFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="shrink-0 gap-1.5"
              >
                <RotateCcw className="size-3.5" />
                Xóa lọc
              </Button>
            ) : null}
          </div>
        </CardHeader>

        <CardContent className="pt-4">
          {loading ? (
            <div className="space-y-2.5">
              {Array.from({ length: 6 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="py-14 text-center text-sm text-muted-foreground">
              Chưa có bản ghi nhật ký nào khớp bộ lọc.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Thời gian</TableHead>
                      <TableHead>Mức độ</TableHead>
                      <TableHead>Loại sự kiện</TableHead>
                      <TableHead>Đối tượng / Mã</TableHead>
                      <TableHead>Chi tiết</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="whitespace-nowrap text-xs text-muted-foreground tabular-nums">
                          {formatDateTime(item.createdAt)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={SEVERITY_BADGE_CLASSES[item.severity]}
                          >
                            {item.severity}
                          </Badge>
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-xs font-medium">
                          {SECURITY_EVENT_LABELS[item.eventType] ??
                            item.eventType}
                        </TableCell>
                        <TableCell className="text-xs">
                          <p className="font-mono font-medium">
                            {item.targetCode || '—'}
                          </p>
                          {item.actorEmail ? (
                            <p className="text-muted-foreground">
                              {item.actorEmail}
                            </p>
                          ) : null}
                        </TableCell>
                        <TableCell className="max-w-md text-xs text-body">
                          {item.detail}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground">
                  Trang {meta.page} / {meta.pageCount} ({meta.total} bản ghi)
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={meta.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="size-4" />
                    Trước
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={meta.page >= meta.pageCount}
                    onClick={() =>
                      setPage((p) => Math.min(meta.pageCount, p + 1))
                    }
                  >
                    Sau
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
