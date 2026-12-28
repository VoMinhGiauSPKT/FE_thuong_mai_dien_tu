'use client';

import { cn } from 'cn';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Gauge,
  RefreshCw,
  Server,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import * as React from 'react';
import {
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SessionExpiredError } from '@/lib/api';
import { formatUptime } from '@/lib/format';
import { dashboardService } from '@/services/dashboard.service';
import type {
  SystemDiagnosticItem,
  SystemHealthMetrics,
} from '@/types/dashboard';

const LATENCY_CHART_CONFIG = {
  p95LatencyMs: { label: 'p95 Latency (ms)', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const STATUS_CHART_CONFIG = {
  '2xx': { label: '2xx OK', color: '#059669' },
  '4xx': { label: '4xx Client', color: '#D97706' },
  '5xx': { label: '5xx Server', color: '#DC2626' },
} satisfies ChartConfig;

const DIAGNOSTIC_LEVEL_STYLES: Record<
  SystemDiagnosticItem['level'],
  {
    badgeLabel: string;
    badgeClass: string;
    containerClass: string;
    Icon: typeof CheckCircle2;
    iconClass: string;
  }
> = {
  ok: {
    badgeLabel: 'Ổn định',
    badgeClass: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    containerClass: 'border-emerald-200/80 bg-emerald-50/40',
    Icon: CheckCircle2,
    iconClass: 'text-emerald-600',
  },
  warning: {
    badgeLabel: 'Cảnh báo',
    badgeClass: 'border-amber-200 bg-amber-50 text-amber-700',
    containerClass: 'border-amber-200/80 bg-amber-50/40',
    Icon: AlertTriangle,
    iconClass: 'text-amber-600',
  },
  critical: {
    badgeLabel: 'Nghiêm trọng',
    badgeClass: 'border-rose-200 bg-rose-50 text-rose-700',
    containerClass: 'border-rose-200/80 bg-rose-50/50',
    Icon: ShieldAlert,
    iconClass: 'text-rose-600',
  },
};

function formatDependencyBadge(
  label: string,
  status: 'UP' | 'DOWN' | 'UNKNOWN' | 'DISABLED',
  pingMs: number | null,
) {
  if (status === 'UP') {
    const slow = pingMs !== null && pingMs >= 50;
    return {
      text: `${label}: UP${pingMs !== null ? ` · ${pingMs} ms` : ''}`,
      className: slow
        ? 'border-amber-200 bg-amber-50 text-amber-700'
        : 'border-emerald-200 bg-emerald-50 text-emerald-700',
    };
  }
  if (status === 'DOWN') {
    return {
      text: `${label}: DOWN`,
      className: 'border-rose-200 bg-rose-50 text-rose-700',
    };
  }
  return {
    text: `${label}: ${status === 'DISABLED' ? 'Tắt' : 'N/A'}`,
    className: 'border-border bg-muted text-muted-foreground',
  };
}

export function AdminSystemHealth() {
  const [health, setHealth] = React.useState<SystemHealthMetrics | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [refreshing, setRefreshing] = React.useState(false);
  const [reloadTick, setReloadTick] = React.useState(0);

  React.useEffect(() => {
    let ignore = false;

    async function loadHealth() {
      if (reloadTick === 0) {
        setLoading(true);
      } else {
        setRefreshing(true);
      }
      try {
        const data = await dashboardService.getSystemHealth();
        if (!ignore) setHealth(data);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải chỉ số giám sát hệ thống',
        );
      } finally {
        if (!ignore) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    void loadHealth();
    return () => {
      ignore = true;
    };
  }, [reloadTick]);

  const statusData = health
    ? [
        { name: '2xx', value: health.statusBreakdown['2xx'], fill: '#059669' },
        { name: '4xx', value: health.statusBreakdown['4xx'], fill: '#D97706' },
        { name: '5xx', value: health.statusBreakdown['5xx'], fill: '#DC2626' },
      ].filter((item) => item.value > 0)
    : [];

  return (
    <div className="space-y-4 border-t border-border pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold tracking-tight">
            Giám sát Hạ tầng API &amp; Chẩn đoán sự cố (System Health)
          </h2>
          <p className="text-xs text-muted-foreground">
            Theo dõi SLA, kết nối MySQL/Redis, các endpoint chậm hoặc lỗi 4xx/5xx
            và gợi ý nguyên nhân khắc phục.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={loading || refreshing}
          onClick={() => setReloadTick((prev) => prev + 1)}
        >
          <RefreshCw
            className={cn('size-4', refreshing && 'animate-spin')}
          />
          Làm mới chỉ số
        </Button>
      </div>

      {loading || !health ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardContent className="space-y-2.5 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <Server className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      Uptime &amp; Hạ tầng
                    </p>
                    <p className="text-lg font-bold tabular-nums">
                      {formatUptime(health.uptimeSeconds)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    formatDependencyBadge(
                      'MySQL',
                      health.dependencies.mysql.status,
                      health.dependencies.mysql.pingMs,
                    ),
                    formatDependencyBadge(
                      'Redis',
                      health.dependencies.redis.status,
                      health.dependencies.redis.pingMs,
                    ),
                  ].map((dep) => (
                    <Badge
                      key={dep.text}
                      variant="outline"
                      className={dep.className}
                    >
                      <Database className="size-3" />
                      {dep.text}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <Activity className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        API Availability (Non-5xx)
                      </p>
                      <p className="text-lg font-bold tabular-nums">
                        {health.availabilityRate}%
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      health.availabilityRate < 95
                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                        : health.availabilityRate < 99
                          ? 'border-amber-200 bg-amber-50 text-amber-700'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }
                  >
                    Mục tiêu &gt;= 99.9%
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">
                  Tổng {health.totalRequests} lượt · RPS (1m): {health.rps1m}/s ·
                  Đang xử lý: {health.activeRequests}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                      <Gauge className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        SLO Phản hồi nhanh (&lt;= 300ms)
                      </p>
                      <p className="text-lg font-bold tabular-nums">
                        {health.sloComplianceRate}%
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      health.sloComplianceRate < 85
                        ? 'border-rose-200 bg-rose-50 text-rose-700'
                        : health.sloComplianceRate < 95
                          ? 'border-amber-200 bg-amber-50 text-amber-700'
                          : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    }
                  >
                    &gt;500ms: {health.slowRequestsCount} lượt
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">
                  Đo trên {health.sampleSize} request gần nhất
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-2.5 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                    <Clock className="size-5" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">
                      p95 / p99 Latency
                    </p>
                    <p className="text-lg font-bold tabular-nums">
                      {health.p95LatencyMs} ms{' '}
                      <span className="text-xs font-normal text-muted-foreground">
                        (p99: {health.p99LatencyMs} ms)
                      </span>
                    </p>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">
                  Avg: {health.avgLatencyMs} ms · p50: {health.p50LatencyMs} ms ·
                  Max: {health.maxLatencyMs} ms
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                      <AlertTriangle className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Lỗi Server (5xx) / Client (4xx)
                      </p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <Badge
                          variant="outline"
                          className={
                            health.errorRate >= 5
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : health.errorRate >= 1
                                ? 'border-amber-200 bg-amber-50 text-amber-700'
                                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          }
                        >
                          5xx: {health.errorRate}%
                        </Badge>
                        <Badge
                          variant="outline"
                          className={
                            health.clientErrorRate >= 15
                              ? 'border-amber-200 bg-amber-50 text-amber-700'
                              : 'border-border bg-muted/50 text-foreground'
                          }
                        >
                          4xx: {health.clientErrorRate}%
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">
                  2xx: {health.statusBreakdown['2xx']} · 4xx:{' '}
                  {health.statusBreakdown['4xx']} · 5xx:{' '}
                  {health.statusBreakdown['5xx']}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="space-y-2.5 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-700">
                      <Cpu className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Node.js RSS / Event Loop Lag
                      </p>
                      <p className="text-lg font-bold tabular-nums">
                        {health.runtime.rssMb} MB{' '}
                        <span className="text-xs font-normal text-muted-foreground">
                          · Lag {health.runtime.eventLoopLagP95Ms} ms
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground tabular-nums">
                  Heap Used: {health.runtime.heapUsedMb}/
                  {health.runtime.heapTotalMb} MB · External:{' '}
                  {health.runtime.externalMb} MB
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="border-b pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Wrench className="size-4 text-primary" />
                Chẩn đoán tự động &amp; Gợi ý khắc phục
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-4">
              {health.diagnostics.map((item) => {
                const style = DIAGNOSTIC_LEVEL_STYLES[item.level];
                const Icon = style.Icon;
                return (
                  <div
                    key={item.id}
                    className={cn(
                      'rounded-lg border p-3 text-xs',
                      style.containerClass,
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        <Icon className={cn('size-4 shrink-0', style.iconClass)} />
                        {item.title}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="outline" className={style.badgeClass}>
                          {style.badgeLabel} · {item.metric}: {item.currentValue}
                        </Badge>
                        <Badge variant="secondary">
                          Mục tiêu: {item.targetValue}
                        </Badge>
                      </div>
                    </div>
                    <p className="mt-1.5 text-muted-foreground">
                      <strong className="font-medium text-foreground">
                        Nguyên nhân:
                      </strong>{' '}
                      {item.cause}
                    </p>
                    <p className="mt-1 text-foreground/90">
                      <strong className="font-medium text-foreground">
                        Hướng xử lý:
                      </strong>{' '}
                      {item.action}
                    </p>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  Độ trễ phản hồi theo thời gian (p95 Latency)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                <ChartContainer
                  config={LATENCY_CHART_CONFIG}
                  className="h-72 w-full"
                >
                  <LineChart data={health.latencyTrend}>
                    <CartesianGrid vertical={false} />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                    />
                    <YAxis tickLine={false} axisLine={false} width={45} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Line
                      type="monotone"
                      dataKey="p95LatencyMs"
                      stroke="var(--color-p95LatencyMs)"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">Tỷ lệ mã HTTP</CardTitle>
              </CardHeader>
              <CardContent className="pt-4">
                {statusData.length === 0 ? (
                  <p className="py-20 text-center text-xs text-muted-foreground">
                    Chưa có dữ liệu request.
                  </p>
                ) : (
                  <ChartContainer
                    config={STATUS_CHART_CONFIG}
                    className="mx-auto h-72 w-full"
                  >
                    <PieChart>
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <ChartLegend content={<ChartLegendContent />} />
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={52}
                        outerRadius={84}
                        paddingAngle={2}
                      >
                        {statusData.map((entry) => (
                          <Cell key={entry.name} fill={entry.fill} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="border-b pb-3">
                <CardTitle className="text-base">
                  Top Endpoint chậm nhất (p95 Latency)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-3">
                {health.slowRoutes.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    Chưa có dữ liệu route trong bộ đệm.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Endpoint</TableHead>
                        <TableHead className="text-right">Lượt</TableHead>
                        <TableHead className="text-right">Avg</TableHead>
                        <TableHead className="text-right">p95</TableHead>
                        <TableHead className="text-right">&gt;500ms</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {health.slowRoutes.map((route) => (
                        <TableRow key={`${route.method}-${route.route}`}>
                          <TableCell className="max-w-60 truncate font-mono text-xs">
                            <span className="font-semibold text-primary">
                              {route.method}
                            </span>{' '}
                            {route.route}
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums">
                            {route.count}
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums">
                            {route.avgMs} ms
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums">
                            <span
                              className={cn(
                                'font-semibold',
                                route.p95Ms >= 500
                                  ? 'text-rose-600'
                                  : route.p95Ms >= 300
                                    ? 'text-amber-600'
                                    : 'text-emerald-600',
                              )}
                            >
                              {route.p95Ms} ms
                            </span>
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums">
                            {route.slowCount}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b pb-3">
                <CardTitle className="text-base">
                  Endpoint phát sinh lỗi (5xx / 4xx)
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-3">
                {health.errorRoutes.length === 0 ? (
                  <p className="py-8 text-center text-xs text-muted-foreground">
                    Không ghi nhận endpoint nào trả về lỗi 4xx hoặc 5xx.
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Endpoint</TableHead>
                        <TableHead className="text-right">Mã cuối</TableHead>
                        <TableHead className="text-right">4xx</TableHead>
                        <TableHead className="text-right">5xx</TableHead>
                        <TableHead className="text-right">Tỷ lệ 5xx</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {health.errorRoutes.map((route) => (
                        <TableRow key={`${route.method}-${route.route}`}>
                          <TableCell className="max-w-60 truncate font-mono text-xs">
                            <span className="font-semibold text-primary">
                              {route.method}
                            </span>{' '}
                            {route.route}
                          </TableCell>
                          <TableCell className="text-right font-mono text-xs tabular-nums">
                            {route.lastStatusCode}
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums text-amber-700">
                            {route.error4xxCount}
                          </TableCell>
                          <TableCell className="text-right text-xs font-semibold tabular-nums">
                            <span
                              className={
                                route.error5xxCount > 0
                                  ? 'text-rose-600'
                                  : 'text-muted-foreground'
                              }
                            >
                              {route.error5xxCount}
                            </span>
                          </TableCell>
                          <TableCell className="text-right text-xs tabular-nums">
                            {route.error5xxRate}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
