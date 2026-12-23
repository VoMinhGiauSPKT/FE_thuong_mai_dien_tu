'use client';

import {
  CalendarClock,
  MapPin,
  QrCode,
  RotateCcw,
  ScanLine,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { PaginationBar } from '@/components/shared/pagination-bar';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { SessionExpiredError } from '@/lib/api';
import {
  DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
  SEARCH_DEBOUNCE_MS,
} from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { checkInService } from '@/services/check-in.service';
import type { CheckInEventItem } from '@/types/check-in';

export function CheckInEventsClient() {
  const [events, setEvents] = React.useState<CheckInEventItem[]>([]);
  const [search, setSearch] = React.useState('');
  const [city, setCity] = React.useState('');
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const debouncedCity = useDebouncedValue(city.trim(), SEARCH_DEBOUNCE_MS);
  const [page, setPage] = React.useState(1);
  const [meta, setMeta] = React.useState({
    total: 0,
    page: 1,
    perPage: DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
    pageCount: 1,
  });
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [refreshTick, setRefreshTick] = React.useState(0);

  React.useEffect(() => {
    let ignore = false;

    async function loadEvents() {
      setLoading(true);
      setError(null);
      try {
        const res = await checkInService.getEvents({
          page,
          perPage: DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
          search: debouncedSearch || undefined,
          city: debouncedCity || undefined,
        });
        if (!ignore) {
          setEvents(res.data);
          setMeta(res.meta);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách sự kiện soát vé';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadEvents();

    return () => {
      ignore = true;
    };
  }, [page, debouncedSearch, debouncedCity, refreshTick]);

  const hasFilters = Boolean(search.trim() || city.trim());

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="space-y-0.5">
          <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight">
            <ScanLine className="size-5 text-primary" />
            Soát vé Check-in
          </h1>
          <p className="text-xs text-muted-foreground">
            Chọn sự kiện đang mở bán để bắt đầu quét mã QR tại cổng.
          </p>
        </div>
        {!loading && !error ? (
          <Badge variant="secondary">{meta.total} sự kiện</Badge>
        ) : null}
      </div>

      {/* Bộ lọc & Tìm kiếm */}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            aria-label="Tìm theo tên sự kiện hoặc địa điểm"
            placeholder="Tìm theo tên sự kiện, địa điểm..."
            className="pl-9"
          />
        </div>

        <div className="relative sm:w-56">
          <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            aria-label="Lọc theo thành phố"
            placeholder="Lọc theo thành phố..."
            className="pl-9"
          />
        </div>

        {hasFilters ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setSearch('');
              setCity('');
              setPage(1);
            }}
          >
            <RotateCcw className="size-4" />
            Đặt lại
          </Button>
        ) : null}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-10 text-center">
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
      ) : events.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-muted/20 p-12 text-center">
          <QrCode className="mx-auto size-8 text-muted-foreground/70" />
          <p className="mt-2 text-sm font-medium">
            {hasFilters
              ? 'Không tìm thấy sự kiện phù hợp'
              : 'Hiện chưa có sự kiện nào đang mở bán'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {hasFilters
              ? 'Thử đổi từ khóa hoặc xóa bộ lọc thành phố.'
              : 'Các sự kiện đã được phê duyệt sẽ hiển thị tại đây để soát vé.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => {
              const percent =
                event.totalTicketsSold > 0
                  ? Math.min(
                      100,
                      Math.round(
                        (event.checkedInCount / event.totalTicketsSold) * 100,
                      ),
                    )
                  : 0;

              return (
                <Card
                  key={event.id}
                  className="flex flex-col justify-between transition-shadow hover:shadow-md"
                >
                  <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4">
                    <div className="space-y-2">
                      <h2 className="line-clamp-2 text-base font-bold text-foreground">
                        {event.title}
                      </h2>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <p className="flex items-center gap-1.5">
                          <CalendarClock className="size-3.5 shrink-0 text-primary" />
                          <span>{formatDateTime(event.startTime)}</span>
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin className="size-3.5 shrink-0 text-primary" />
                          <span className="line-clamp-1">
                            {event.venueName}, {event.city}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">
                            Tiến độ vào cổng
                          </span>
                          <span className="font-semibold text-foreground">
                            {event.checkedInCount} / {event.totalTicketsSold} (
                            {percent}%)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      <Link
                        href={`/staff/check-in/${event.id}`}
                        className={buttonVariants({
                          size: 'sm',
                          className: 'w-full',
                        })}
                      >
                        <QrCode className="size-4" />
                        Bắt đầu soát vé
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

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
