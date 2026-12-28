'use client';

import {
  CalendarClock,
  MapPin,
  MessageSquareWarning,
  QrCode,
  RotateCcw,
  Search,
  Ticket,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { FallbackImage } from '@/components/shared/fallback-image';
import { PaginationBar } from '@/components/shared/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { SessionExpiredError } from '@/lib/api';
import {
  DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
  SEARCH_DEBOUNCE_MS,
} from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { ticketsService } from '@/services/tickets.service';
import type { MyTicketEventGroup } from '@/types/ticket';

type EventTicketTab = 'upcoming' | 'past';

export function MyTicketsClient() {
  const [activeTab, setActiveTab] = React.useState<EventTicketTab>('upcoming');
  const [search, setSearch] = React.useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const [page, setPage] = React.useState(1);
  const [refreshTick, setRefreshTick] = React.useState(0);
  const [groups, setGroups] = React.useState<MyTicketEventGroup[]>([]);
  const [meta, setMeta] = React.useState({
    total: 0,
    page: 1,
    perPage: DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
    pageCount: 1,
  });
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let ignore = false;

    async function loadTicketEvents() {
      setLoading(true);
      setError(null);
      try {
        const res = await ticketsService.getMyTicketEvents({
          page,
          perPage: DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
          tab: activeTab,
          search: debouncedSearch || undefined,
        });
        if (!ignore) {
          setGroups(res.data);
          setMeta(res.meta);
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

    void loadTicketEvents();

    return () => {
      ignore = true;
    };
  }, [activeTab, debouncedSearch, page, refreshTick]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <Ticket className="size-5 text-primary" />
            Vé của tôi
          </h1>
          <p className="text-xs text-muted-foreground">
            Vé được gom theo từng sự kiện. Chọn sự kiện để lọc vùng vé và mở mã
            QR check-in.
          </p>
        </div>
        {!loading && !error ? (
          <Badge variant="secondary">{meta.total} sự kiện</Badge>
        ) : null}
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === 'upcoming' || value === 'past') {
            setActiveTab(value);
            setPage(1);
          }
        }}
        className="w-full"
      >
        <TabsList
          variant="line"
          className="w-full justify-start border-b border-border"
        >
          <TabsTrigger value="upcoming">Sắp diễn ra</TabsTrigger>
          <TabsTrigger value="past">Đã dùng / Đã qua</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          aria-label="Tìm theo tên sự kiện, địa điểm, mã vé hoặc mã đơn"
          placeholder="Tìm theo tên sự kiện, địa điểm, mã vé (TCK-...) hoặc mã đơn..."
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-10 text-center">
          <p className="text-sm font-medium text-destructive">{error}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setRefreshTick((t) => t + 1)}
          >
            <RotateCcw className="size-4" />
            Thử lại
          </Button>
        </div>
      ) : groups.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/20 px-4 py-14 text-center">
          <QrCode className="size-8 text-muted-foreground/70" />
          <p className="text-sm font-medium">
            {debouncedSearch
              ? 'Không tìm thấy sự kiện phù hợp'
              : activeTab === 'upcoming'
                ? 'Bạn chưa có vé sự kiện sắp diễn ra'
                : 'Chưa có vé đã sử dụng hoặc đã qua'}
          </p>
          <p className="text-xs text-muted-foreground">
            Sau khi thanh toán thành công, vé sẽ được gom theo sự kiện tại đây.
          </p>
          {activeTab === 'upcoming' && !debouncedSearch ? (
            <Link
              href="/events"
              className={buttonVariants({
                variant: 'outline',
                size: 'sm',
                className: 'mt-2',
              })}
            >
              Khám phá sự kiện
            </Link>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          {groups.map((group) => {
            const tierSummaryText = group.tierSummary
              .map((t) => `${t.name} ×${t.count}`)
              .join(' · ');

            return (
              <Card
                key={group.eventId}
                className="overflow-hidden transition-shadow hover:shadow-md"
              >
                <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <div className="aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-muted/30 sm:h-24 sm:w-40">
                    <FallbackImage
                      src={group.event?.bannerUrl ?? null}
                      alt={group.event?.title ?? 'Sự kiện'}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="font-semibold">
                        {group.totalTickets} vé
                      </Badge>
                      {group.validCount > 0 ? (
                        <Badge
                          variant="outline"
                          className="border-emerald-200 bg-emerald-50 text-emerald-700"
                        >
                          {group.validCount} còn hiệu lực
                        </Badge>
                      ) : null}
                      {group.usedCount > 0 ? (
                        <Badge
                          variant="outline"
                          className="border-sky-200 bg-sky-50 text-sky-700"
                        >
                          {group.usedCount} đã dùng
                        </Badge>
                      ) : null}
                      {group.cancelledCount > 0 ? (
                        <Badge
                          variant="outline"
                          className="border-rose-200 bg-rose-50 text-rose-700"
                        >
                          {group.cancelledCount} đã hủy
                        </Badge>
                      ) : null}
                    </div>

                    <h2 className="line-clamp-1 text-base font-bold text-foreground">
                      {group.event?.title ?? `Sự kiện #${group.eventId}`}
                    </h2>

                    {group.event ? (
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <CalendarClock className="size-3.5 shrink-0 text-primary" />
                          {formatDateTime(group.event.startTime)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="size-3.5 shrink-0 text-primary" />
                          {group.event.venueName}, {group.event.city}
                        </span>
                      </div>
                    ) : null}

                    <p className="text-xs text-muted-foreground">
                      {tierSummaryText}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {group.usedCount > 0 ? (
                      <Link
                        href={`/profile/complaints/${group.eventId}`}
                        className={buttonVariants({
                          variant: 'outline',
                          size: 'sm',
                          className: 'w-full sm:w-auto',
                        })}
                      >
                        <MessageSquareWarning className="size-4" />
                        Khiếu nại
                      </Link>
                    ) : null}
                    <Link
                      href={`/profile/tickets/${group.eventId}`}
                      className={buttonVariants({
                        size: 'sm',
                        className: 'w-full sm:w-auto',
                      })}
                    >
                      <QrCode className="size-4" />
                      Xem danh sách vé
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <PaginationBar
            page={meta.page}
            pageCount={meta.pageCount}
            total={meta.total}
            itemLabel="sự kiện"
            loading={loading}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
