'use client';

import { Activity, AlertTriangle, Clock, Server } from 'lucide-react';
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
import { SessionExpiredError } from '@/lib/api';
import { formatUptime } from '@/lib/format';
import { dashboardService } from '@/services/dashboard.service';
import type { SystemHealthMetrics } from '@/types/dashboard';

const LATENCY_CHART_CONFIG = {
  p95LatencyMs: { label: 'p95 Latency (ms)', color: 'var(--chart-1)' },
} satisfies ChartConfig;

const STATUS_CHART_CONFIG = {
  '2xx': { label: '2xx OK', color: '#059669' },
  '4xx': { label: '4xx Client', color: '#D97706' },
  '5xx': { label: '5xx Server', color: '#DC2626' },
} satisfies ChartConfig;

export function AdminSystemHealth() {
  const [health, setHealth] = React.useState<SystemHealthMetrics | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let ignore = false;

    async function loadHealth() {
      setLoading(true);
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
        if (!ignore) setLoading(false);
      }
    }

    void loadHealth();
    return () => {
      ignore = true;
    };
  }, []);

  const statusData = health
    ? [
        { name: '2xx', value: health.statusBreakdown['2xx'], fill: '#059669' },
        { name: '4xx', value: health.statusBreakdown['4xx'], fill: '#D97706' },
        { name: '5xx', value: health.statusBreakdown['5xx'], fill: '#DC2626' },
      ].filter((item) => item.value > 0)
    : [];

  return (
    <div className="space-y-4 border-t border-border pt-6">
      <div>
        <h2 className="text-lg font-bold tracking-tight">
          Giám sát Hạ tầng API (System Health)
        </h2>
        <p className="text-xs text-muted-foreground">
          Theo dõi độ trễ phản hồi p95 Latency và phân bố mã trạng thái HTTP
          thời gian thực.
        </p>
      </div>

      {loading || !health ? (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
            <Skeleton className="h-24 rounded-xl" />
          </div>
          <Skeleton className="h-72 rounded-xl" />
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Server className="size-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Uptime</p>
                  <p className="text-lg font-bold tabular-nums">
                    {formatUptime(health.uptimeSeconds)}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex size-10 items-center justify-center rounded-lg bg-sky-50 text-sky-700">
                  <Clock className="size-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">p95 Latency</p>
                  <p className="text-lg font-bold tabular-nums">
                    {health.p95LatencyMs} ms
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex size-10 items-center justify-center rounded-lg bg-rose-50 text-rose-700">
                  <AlertTriangle className="size-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">
                    Error Rate (5xx)
                  </p>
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
                    {health.errorRate}%
                  </Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center gap-3 p-4">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Activity className="size-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tổng Request</p>
                  <p className="text-lg font-bold tabular-nums">
                    {health.totalRequests}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  Độ trễ phản hồi (p95 Latency)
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
        </>
      )}
    </div>
  );
}
