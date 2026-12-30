'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { EventCard } from '@/components/events/event-card';
import { EventDateFilter } from '@/components/events/event-date-filter';
import { FadeInUp } from '@/components/shared/fade-in-up';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
  DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
  PUBLIC_EVENT_PHASE_OPTIONS,
  SEARCH_DEBOUNCE_MS,
} from '@/lib/constants';
import { categoriesService } from '@/services/categories.service';
import { eventsService } from '@/services/events.service';
import type { Category } from '@/types/category';
import type { EventItem, PublicEventPhase } from '@/types/event';

interface PublicEventsBrowserProps {
  lockedCategorySlug?: string;
  syncWithUrl?: boolean;
  pageSize?: number;
}

function parsePhase(value: string | null): PublicEventPhase | '' {
  if (value === 'UPCOMING' || value === 'ONGOING' || value === 'ENDED') {
    return value;
  }
  return '';
}

export function PublicEventsBrowser({
  lockedCategorySlug,
  syncWithUrl = false,
  pageSize = DEFAULT_PUBLIC_EVENTS_PAGE_SIZE,
}: PublicEventsBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const urlQ = syncWithUrl ? searchParams.get('q') ?? '' : '';
  const urlCategory = syncWithUrl ? searchParams.get('category') ?? '' : '';
  const urlPhase = syncWithUrl ? parsePhase(searchParams.get('phase')) : '';
  const urlFrom = syncWithUrl ? searchParams.get('from') ?? '' : '';
  const urlTo = syncWithUrl ? searchParams.get('to') ?? '' : '';
  const urlPageRaw = syncWithUrl ? Number(searchParams.get('page') ?? '1') : 1;
  const urlPage =
    Number.isInteger(urlPageRaw) && urlPageRaw > 0 ? urlPageRaw : 1;

  const [keyword, setKeyword] = React.useState(urlQ);
  const [debouncedKeyword, setDebouncedKeyword] = React.useState(urlQ);
  const [categorySlug, setCategorySlug] = React.useState(
    lockedCategorySlug ?? urlCategory,
  );
  const [phase, setPhase] = React.useState<PublicEventPhase | ''>(urlPhase);
  const [fromDate, setFromDate] = React.useState(urlFrom);
  const [toDate, setToDate] = React.useState(urlTo);
  const [page, setPage] = React.useState(urlPage);

  const buildUrlKey = (
    qVal: string,
    catVal: string,
    phaseVal: string,
    fromVal: string,
    toVal: string,
    pageVal: number,
  ) => `${qVal}|${catVal}|${phaseVal}|${fromVal}|${toVal}|${pageVal}`;

  // Sync draft state only when external navigation changes URL search params
  const urlSyncKey = syncWithUrl
    ? buildUrlKey(urlQ, urlCategory, urlPhase, urlFrom, urlTo, urlPage)
    : '';
  const [lastPushedUrlKey, setLastPushedUrlKey] = React.useState<string | null>(
    null,
  );
  const [prevUrlSyncKey, setPrevUrlSyncKey] = React.useState(urlSyncKey);
  if (syncWithUrl && prevUrlSyncKey !== urlSyncKey) {
    setPrevUrlSyncKey(urlSyncKey);
    if (lastPushedUrlKey === urlSyncKey) {
      setLastPushedUrlKey(null);
    } else {
      setKeyword(urlQ);
      setDebouncedKeyword(urlQ);
      setCategorySlug(lockedCategorySlug ?? urlCategory);
      setPhase(urlPhase);
      setFromDate(urlFrom);
      setToDate(urlTo);
      setPage(urlPage);
    }
  }

  const [categories, setCategories] = React.useState<Category[]>([]);
  const [events, setEvents] = React.useState<EventItem[]>([]);
  const [meta, setMeta] = React.useState({
    total: 0,
    page: 1,
    perPage: pageSize,
    pageCount: 1,
  });
  const [loading, setLoading] = React.useState(true);

  const updateUrlParams = React.useCallback(
    (next: {
      q?: string;
      category?: string;
      phase?: string;
      from?: string;
      to?: string;
      page?: number;
    }) => {
      if (!syncWithUrl) return;
      const normalizedQ = next.q?.trim() ?? '';
      const normalizedCat = !lockedCategorySlug ? (next.category ?? '') : '';
      const normalizedPhase = next.phase ?? '';
      const normalizedFrom = next.from ?? '';
      const normalizedTo = next.to ?? '';
      const normalizedPage = next.page && next.page > 1 ? next.page : 1;

      const params = new URLSearchParams();
      if (normalizedQ) params.set('q', normalizedQ);
      if (normalizedCat) params.set('category', normalizedCat);
      if (normalizedPhase) params.set('phase', normalizedPhase);
      if (normalizedFrom) params.set('from', normalizedFrom);
      if (normalizedTo) params.set('to', normalizedTo);
      if (normalizedPage > 1) params.set('page', String(normalizedPage));

      const nextUrlKey = buildUrlKey(
        normalizedQ,
        normalizedCat,
        normalizedPhase,
        normalizedFrom,
        normalizedTo,
        normalizedPage,
      );
      setLastPushedUrlKey(nextUrlKey);

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [syncWithUrl, lockedCategorySlug, pathname, router],
  );

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextQ = keyword.trim();
      setDebouncedKeyword(nextQ);

      if (syncWithUrl) {
        const currentUrlKey = buildUrlKey(
          urlQ,
          lockedCategorySlug ? '' : urlCategory,
          urlPhase,
          urlFrom,
          urlTo,
          urlPage,
        );
        const targetUrlKey = buildUrlKey(
          nextQ,
          lockedCategorySlug ? '' : categorySlug,
          phase,
          fromDate,
          toDate,
          page,
        );
        if (currentUrlKey !== targetUrlKey) {
          updateUrlParams({
            q: nextQ,
            category: lockedCategorySlug ?? categorySlug,
            phase,
            from: fromDate,
            to: toDate,
            page,
          });
        }
      }
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [
    keyword,
    categorySlug,
    phase,
    fromDate,
    toDate,
    lockedCategorySlug,
    page,
    syncWithUrl,
    urlQ,
    urlCategory,
    urlPhase,
    urlFrom,
    urlTo,
    urlPage,
    updateUrlParams,
  ]);

  React.useEffect(() => {
    if (lockedCategorySlug) return;
    let ignore = false;

    async function loadCategories() {
      try {
        const res = await categoriesService.getPublicCategories();
        if (!ignore) {
          setCategories(res);
        }
      } catch (err) {
        if (!ignore) {
          toast.error(
            err instanceof Error
              ? err.message
              : 'Không thể tải danh mục sự kiện',
          );
        }
      }
    }

    void loadCategories();

    return () => {
      ignore = true;
    };
  }, [lockedCategorySlug]);

  React.useEffect(() => {
    let ignore = false;
    const effectiveCategory = lockedCategorySlug ?? (categorySlug || undefined);

    async function loadEvents() {
      setLoading(true);
      try {
        const res = await eventsService.getPublicEvents({
          q: debouncedKeyword || undefined,
          category: effectiveCategory,
          phase: phase || 'ALL',
          from: fromDate || undefined,
          to: toDate || undefined,
          page,
          perPage: pageSize,
        });
        if (!ignore) {
          setEvents(res.data);
          setMeta(res.meta);
        }
      } catch (err) {
        if (!ignore) {
          toast.error(
            err instanceof Error
              ? err.message
              : 'Không thể tải danh sách sự kiện',
          );
        }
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
  }, [
    lockedCategorySlug,
    categorySlug,
    debouncedKeyword,
    phase,
    fromDate,
    toDate,
    page,
    pageSize,
  ]);

  const activeCategoryValue = lockedCategorySlug ?? categorySlug;
  const selectedCategoryLabel =
    categories.find((cat) => cat.slug === categorySlug)?.name ??
    'Tất cả danh mục';
  const selectedPhaseLabel =
    PUBLIC_EVENT_PHASE_OPTIONS.find((opt) => opt.value === (phase || 'ALL'))
      ?.label ?? 'Tất cả trạng thái';
  const hasFilters = Boolean(
    keyword.trim() ||
      (!lockedCategorySlug && categorySlug) ||
      phase ||
      fromDate ||
      toDate,
  );

  function handleReset() {
    setKeyword('');
    setDebouncedKeyword('');
    if (!lockedCategorySlug) {
      setCategorySlug('');
    }
    setPhase('');
    setFromDate('');
    setToDate('');
    setPage(1);
    updateUrlParams({});
  }

  return (
    <div className="space-y-6">
      {/* Thanh lọc */}
      <FadeInUp delayMs={50}>
        <Card className="py-3">
          <CardContent className="flex flex-col gap-3 px-4 md:flex-row md:flex-wrap md:items-center">
            <Input
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm tên sự kiện, địa điểm, thành phố..."
              className="min-w-52 flex-1"
            />

            {!lockedCategorySlug ? (
              <Select
                value={categorySlug || 'ALL'}
                onValueChange={(value) => {
                  const nextCat = !value || value === 'ALL' ? '' : value;
                  setCategorySlug(nextCat);
                  setPage(1);
                  updateUrlParams({
                    q: keyword.trim(),
                    category: nextCat,
                    phase,
                    from: fromDate,
                    to: toDate,
                    page: 1,
                  });
                }}
              >
                <SelectTrigger className="w-full md:w-44">
                  <SelectValue>{selectedCategoryLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Tất cả danh mục</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : null}

            <Select
              value={phase || 'ALL'}
              onValueChange={(value) => {
                const nextPhase =
                  !value || value === 'ALL' ? '' : parsePhase(value);
                setPhase(nextPhase);
                setPage(1);
                updateUrlParams({
                  q: keyword.trim(),
                  category: activeCategoryValue,
                  phase: nextPhase,
                  from: fromDate,
                  to: toDate,
                  page: 1,
                });
              }}
            >
              <SelectTrigger className="w-full md:w-44">
                <SelectValue>{selectedPhaseLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {PUBLIC_EVENT_PHASE_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <EventDateFilter
              from={fromDate}
              to={toDate}
              onChange={(next) => {
                setFromDate(next.from);
                setToDate(next.to);
                setPage(1);
                updateUrlParams({
                  q: keyword.trim(),
                  category: activeCategoryValue,
                  phase,
                  from: next.from,
                  to: next.to,
                  page: 1,
                });
              }}
            />

            {hasFilters ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="shrink-0"
              >
                Xóa lọc
              </Button>
            ) : null}
          </CardContent>
        </Card>
      </FadeInUp>

      {/* Kết quả */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Card key={idx} className="overflow-hidden p-4">
              <div className="space-y-3">
                <Skeleton className="aspect-[16/10] w-full rounded-lg" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </Card>
          ))}
        </div>
      ) : events.length === 0 ? (
        <FadeInUp>
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-14 text-center">
              <p className="text-base font-semibold text-foreground">
                Chưa có sự kiện phù hợp
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Thử đổi từ khóa hoặc bộ lọc khác.
              </p>
              {hasFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  className="mt-4"
                >
                  Xem tất cả sự kiện
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </FadeInUp>
      ) : (
        <FadeInUp delayMs={80} className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          {meta.pageCount > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">
                Trang {meta.page} / {meta.pageCount} ({meta.total} sự kiện)
              </p>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={meta.page <= 1}
                  onClick={() => {
                    const nextPage = Math.max(1, meta.page - 1);
                    setPage(nextPage);
                    updateUrlParams({
                      q: keyword.trim(),
                      category: activeCategoryValue,
                      phase,
                      from: fromDate,
                      to: toDate,
                      page: nextPage,
                    });
                  }}
                >
                  Trang trước
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={meta.page >= meta.pageCount}
                  onClick={() => {
                    const nextPage = Math.min(meta.pageCount, meta.page + 1);
                    setPage(nextPage);
                    updateUrlParams({
                      q: keyword.trim(),
                      category: activeCategoryValue,
                      phase,
                      from: fromDate,
                      to: toDate,
                      page: nextPage,
                    });
                  }}
                >
                  Trang sau
                </Button>
              </div>
            </div>
          ) : null}
        </FadeInUp>
      )}
    </div>
  );
}
