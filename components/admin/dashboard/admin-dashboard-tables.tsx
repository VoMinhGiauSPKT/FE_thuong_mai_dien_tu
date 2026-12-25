'use client';

import { ArrowUpRight, ExternalLink, MapPin } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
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
import { formatCurrencyVnd } from '@/lib/format';
import type { AdminDashboardOverview } from '@/types/dashboard';

interface AdminDashboardTablesProps {
  topEvents: AdminDashboardOverview['topEvents'];
  organizerSettlements: AdminDashboardOverview['organizerSettlements'];
  onCrossFilterCity: (city: string) => void;
}

export function AdminDashboardTables({
  topEvents,
  organizerSettlements,
  onCrossFilterCity,
}: AdminDashboardTablesProps) {
  const [drillEvent, setDrillEvent] = React.useState<
    AdminDashboardOverview['topEvents'][number] | null
  >(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b">
            <CardTitle className="text-base">
              Top 5 sự kiện doanh thu cao
            </CardTitle>
            <CardDescription>
              Bấm vào sự kiện để mở Drawer Drill-down hoặc đi tới trang quản trị
              chi tiết.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {topEvents.length === 0 ? (
              <p className="py-12 text-center text-xs text-muted-foreground">
                Chưa có sự kiện phát sinh doanh thu theo bộ lọc này.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Sự kiện</TableHead>
                      <TableHead className="text-right">Vé bán</TableHead>
                      <TableHead className="text-right">Doanh thu</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {topEvents.map((ev) => (
                      <TableRow
                        key={ev.id}
                        onClick={() => setDrillEvent(ev)}
                        className="cursor-pointer hover:bg-muted/60"
                      >
                        <TableCell className="max-w-52">
                          <HoverCard>
                            <HoverCardTrigger
                              render={
                                <span className="block truncate font-medium text-foreground hover:text-primary">
                                  {ev.title}
                                </span>
                              }
                            />
                            <HoverCardContent
                              align="start"
                              className="w-64 space-y-1.5 text-xs"
                            >
                              <p className="font-semibold">{ev.title}</p>
                              <p className="text-muted-foreground">
                                {ev.categoryName} • {ev.city}
                              </p>
                              <p>
                                Doanh thu:{' '}
                                <strong className="text-cta">
                                  {formatCurrencyVnd(ev.revenue)}
                                </strong>
                              </p>
                            </HoverCardContent>
                          </HoverCard>
                          <span className="text-[11px] text-muted-foreground">
                            {ev.categoryName} • {ev.city}
                          </span>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {ev.ticketsSold}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-cta tabular-nums">
                          {formatCurrencyVnd(ev.revenue)}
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
            <CardTitle className="text-base">Đối soát Nhà tổ chức</CardTitle>
            <CardDescription>
              Bấm tên Nhà tổ chức để mở trang hồ sơ &amp; kiểm duyệt đối tác.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4">
            {organizerSettlements.length === 0 ? (
              <p className="py-12 text-center text-xs text-muted-foreground">
                Chưa có dữ liệu đối soát theo bộ lọc này.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nhà tổ chức</TableHead>
                      <TableHead className="text-right">Tổng bán</TableHead>
                      <TableHead className="text-right">Phí 5%</TableHead>
                      <TableHead className="text-right">Thực nhận</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {organizerSettlements.map((row) => (
                      <TableRow key={row.organizerId}>
                        <TableCell className="font-medium">
                          <Link
                            href={`/admin/organizers/${row.organizerId}`}
                            className="inline-flex items-center gap-1 hover:text-primary hover:underline"
                          >
                            <span className="max-w-36 truncate">
                              {row.organizerName}
                            </span>
                            <ArrowUpRight className="size-3 shrink-0 opacity-60" />
                          </Link>
                          <p className="text-[11px] font-normal text-muted-foreground">
                            {row.eventsCount} sự kiện
                          </p>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">
                          {formatCurrencyVnd(row.grossSales)}
                        </TableCell>
                        <TableCell className="text-right text-emerald-700 tabular-nums">
                          {formatCurrencyVnd(row.platformFee)}
                        </TableCell>
                        <TableCell className="text-right font-semibold text-primary tabular-nums">
                          {formatCurrencyVnd(row.netPayout)}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* shadcn Sheet Drill-down sự kiện từ Top 5 */}
      <Sheet
        open={Boolean(drillEvent)}
        onOpenChange={(open) => {
          if (!open) setDrillEvent(null);
        }}
      >
        <SheetContent side="right" className="w-full sm:max-w-md">
          <SheetHeader className="border-b">
            <SheetTitle>Drill-down Sự kiện</SheetTitle>
            <SheetDescription>
              Xem nhanh hiệu suất bán vé và mở chi tiết quản trị sự kiện.
            </SheetDescription>
          </SheetHeader>

          {drillEvent ? (
            <div className="space-y-4 p-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-foreground">
                  {drillEvent.title}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary">{drillEvent.categoryName}</Badge>
                  <Badge variant="outline">
                    <MapPin className="size-3" />
                    {drillEvent.city}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">Doanh thu</p>
                  <p className="mt-1 text-lg font-bold text-cta tabular-nums">
                    {formatCurrencyVnd(drillEvent.revenue)}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-muted/30 p-3">
                  <p className="text-xs text-muted-foreground">Số vé đã bán</p>
                  <p className="mt-1 text-lg font-bold text-foreground tabular-nums">
                    {drillEvent.ticketsSold} vé
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href={`/admin/events/${drillEvent.id}`}
                  className={buttonVariants({
                    className: 'w-full justify-center gap-1.5',
                  })}
                >
                  Mở chi tiết sự kiện &amp; danh sách đơn hàng
                  <ExternalLink className="size-4" />
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onCrossFilterCity(drillEvent.city);
                    setDrillEvent(null);
                  }}
                >
                  Cross-filter Dashboard theo {drillEvent.city}
                </Button>
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
