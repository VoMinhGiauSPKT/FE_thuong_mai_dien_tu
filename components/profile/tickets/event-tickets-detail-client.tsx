'use client';

import {
  ArrowLeft,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Phone,
  PhoneCall,
  QrCode,
  RotateCcw,
  Ticket,
} from 'lucide-react';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import * as React from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SessionExpiredError } from '@/lib/api';
import { QR_DIALOG_SIZE, TICKET_STATUS_DISPLAY } from '@/lib/constants';
import { formatDateTime, toTelHref } from '@/lib/format';
import { ticketsService } from '@/services/tickets.service';
import type { MyTicketItem, TicketStatus } from '@/types/ticket';

type StatusFilter = 'ALL' | Extract<TicketStatus, 'VALID' | 'USED'>;

export function EventTicketsDetailClient({ eventId }: { eventId: number }) {
  const isValidId = Number.isInteger(eventId) && eventId > 0;
  const [tickets, setTickets] = React.useState<MyTicketItem[]>([]);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã sự kiện không hợp lệ',
  );
  const [refreshTick, setRefreshTick] = React.useState(0);
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>('ALL');
  const [tierFilter, setTierFilter] = React.useState<string>('ALL');
  const [qrIndex, setQrIndex] = React.useState<number | null>(null);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadTickets() {
      setLoading(true);
      setError(null);
      try {
        const data = await ticketsService.getMyTickets(eventId);
        if (!ignore) {
          setTickets(data);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error ? err.message : 'Không thể tải danh sách vé';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadTickets();

    return () => {
      ignore = true;
    };
  }, [eventId, isValidId, refreshTick]);

  const tierOptions = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const t of tickets) {
      const name = t.ticketTier?.name ?? `Vùng #${t.ticketTierId}`;
      map.set(name, (map.get(name) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
  }, [tickets]);

  const filteredTickets = React.useMemo(() => {
    return tickets.filter((t) => {
      const matchStatus =
        statusFilter === 'ALL' ? true : t.status === statusFilter;
      const tierName = t.ticketTier?.name ?? `Vùng #${t.ticketTierId}`;
      const matchTier = tierFilter === 'ALL' ? true : tierName === tierFilter;
      return matchStatus && matchTier;
    });
  }, [tickets, statusFilter, tierFilter]);

  const activeQrTicket =
    qrIndex !== null ? (filteredTickets[qrIndex] ?? null) : null;
  const eventInfo = tickets[0]?.event;

  React.useEffect(() => {
    if (qrIndex === null || filteredTickets.length <= 1) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') {
        setQrIndex((i) => (i !== null && i > 0 ? i - 1 : i));
      } else if (e.key === 'ArrowRight') {
        setQrIndex((i) =>
          i !== null && i < filteredTickets.length - 1 ? i + 1 : i,
        );
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [qrIndex, filteredTickets.length]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-16 w-full rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-8 text-center">
        <p className="text-sm font-medium text-destructive">{error}</p>
        <div className="flex items-center gap-2">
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
            href="/profile/tickets"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <ArrowLeft className="size-4" />
            Quay lại Vé của tôi
          </Link>
        </div>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <Ticket className="mx-auto size-8 text-muted-foreground/70" />
        <p className="mt-2 text-sm font-medium">
          Không tìm thấy vé nào cho sự kiện này
        </p>
        <Link
          href="/profile/tickets"
          className={buttonVariants({
            variant: 'outline',
            size: 'sm',
            className: 'mt-4',
          })}
        >
          <ArrowLeft className="size-4" />
          Quay lại Vé của tôi
        </Link>
      </div>
    );
  }

  const validCount = tickets.filter((t) => t.status === 'VALID').length;
  const usedCount = tickets.filter((t) => t.status === 'USED').length;
  const supportHotline = eventInfo?.supportHotline ?? null;
  const supportHotlineHref = toTelHref(supportHotline);
  const organizerName = eventInfo?.organizerName ?? null;

  return (
    <>
      <div className="space-y-5">
        <div className="space-y-3">
          <Link
            href="/profile/tickets"
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground hover:text-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            Quay lại Vé của tôi
          </Link>

          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <h1 className="text-xl font-bold tracking-tight text-foreground">
                {eventInfo?.title ?? `Sự kiện #${eventId}`}
              </h1>
              {eventInfo ? (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1">
                    <CalendarClock className="size-3.5 text-primary" />
                    {formatDateTime(eventInfo.startTime)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="size-3.5 text-primary" />
                    {eventInfo.venueName}, {eventInfo.address}, {eventInfo.city}
                  </span>
                </div>
              ) : null}
            </div>
            <Badge variant="secondary">{tickets.length} vé</Badge>
          </div>

          {supportHotline && supportHotlineHref ? (
            <div className="flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                  <PhoneCall className="size-5" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="truncate text-xs font-medium text-muted-foreground sm:text-sm">
                    Hotline hỗ trợ Ban tổ chức
                    {organizerName ? ` · ${organizerName}` : ''}
                  </p>
                  <a
                    href={supportHotlineHref}
                    className="inline-block text-lg font-bold tracking-wide text-primary hover:underline sm:text-xl"
                  >
                    {supportHotline}
                  </a>
                </div>
              </div>

              <a
                href={supportHotlineHref}
                className={buttonVariants({
                  variant: 'default',
                  size: 'default',
                  className: 'w-full shrink-0 sm:w-auto',
                })}
              >
                <Phone className="size-4" />
                Gọi ngay
              </a>
            </div>
          ) : null}
        </div>

        <Tabs
          value={statusFilter}
          onValueChange={(value) => {
            if (value === 'ALL' || value === 'VALID' || value === 'USED') {
              setStatusFilter(value);
              setQrIndex(null);
            }
          }}
          className="w-full"
        >
          <TabsList>
            <TabsTrigger value="ALL">Tất cả ({tickets.length})</TabsTrigger>
            <TabsTrigger value="VALID">
              Còn hiệu lực ({validCount})
            </TabsTrigger>
            <TabsTrigger value="USED">Đã sử dụng ({usedCount})</TabsTrigger>
          </TabsList>
        </Tabs>

        {tierOptions.length > 1 ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="xs"
              variant={tierFilter === 'ALL' ? 'default' : 'outline'}
              onClick={() => {
                setTierFilter('ALL');
                setQrIndex(null);
              }}
            >
              Tất cả vùng ({tickets.length})
            </Button>
            {tierOptions.map((tier) => (
              <Button
                key={tier.name}
                type="button"
                size="xs"
                variant={tierFilter === tier.name ? 'default' : 'outline'}
                onClick={() => {
                  setTierFilter(tier.name);
                  setQrIndex(null);
                }}
              >
                {tier.name} ({tier.count})
              </Button>
            ))}
          </div>
        ) : null}

        {filteredTickets.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-muted/20 p-10 text-center text-xs text-muted-foreground">
            Không có vé nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredTickets.map((ticket, index) => {
              const statusMeta = TICKET_STATUS_DISPLAY[ticket.status];
              return (
                <Card key={ticket.id}>
                  <CardContent className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-muted-foreground">
                          Vé #{index + 1}/{filteredTickets.length}
                        </span>
                        <Badge className="uppercase">
                          {ticket.ticketTier?.name ??
                            `Vùng #${ticket.ticketTierId}`}
                        </Badge>
                        <Badge
                          variant="outline"
                          className={statusMeta.className}
                        >
                          {statusMeta.label}
                        </Badge>
                      </div>
                      <p className="font-mono text-xs text-foreground">
                        {ticket.ticketCode}
                      </p>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setQrIndex(index)}
                    >
                      <QrCode className="size-4" />
                      Mở QR
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <Dialog
        open={activeQrTicket !== null}
        onOpenChange={(open) => {
          if (!open) setQrIndex(null);
        }}
      >
        <DialogContent className="bg-white text-slate-900 sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center text-slate-900">
              {qrIndex !== null
                ? `Vé ${qrIndex + 1} / ${filteredTickets.length}`
                : 'Mã QR Check-in'}
            </DialogTitle>
          </DialogHeader>

          {activeQrTicket && qrIndex !== null ? (
            <div className="flex flex-col items-center gap-4 bg-white p-3 text-center">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <QRCodeSVG
                  value={activeQrTicket.ticketCode}
                  size={QR_DIALOG_SIZE}
                />
              </div>

              <div className="space-y-1.5">
                <Badge className="uppercase">
                  {activeQrTicket.ticketTier?.name ?? 'Vé sự kiện'}
                </Badge>
                <p className="font-mono text-sm font-bold tracking-wider text-slate-900">
                  {activeQrTicket.ticketCode}
                </p>
                <Badge
                  variant="outline"
                  className={
                    TICKET_STATUS_DISPLAY[activeQrTicket.status].className
                  }
                >
                  {TICKET_STATUS_DISPLAY[activeQrTicket.status].label}
                </Badge>
              </div>

              {filteredTickets.length > 1 ? (
                <div className="flex w-full items-center justify-between gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={qrIndex <= 0}
                    onClick={() => setQrIndex((i) => (i !== null ? i - 1 : 0))}
                    className="border-slate-300 text-slate-900 hover:bg-slate-100"
                  >
                    <ChevronLeft className="size-4" />
                    Vé trước
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={qrIndex >= filteredTickets.length - 1}
                    onClick={() =>
                      setQrIndex((i) =>
                        i !== null
                          ? Math.min(filteredTickets.length - 1, i + 1)
                          : 0,
                      )
                    }
                    className="border-slate-300 text-slate-900 hover:bg-slate-100"
                  >
                    Vé sau
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              ) : null}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
