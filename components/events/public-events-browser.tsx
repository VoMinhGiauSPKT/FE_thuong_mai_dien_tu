'use client';

import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  RotateCcw,
  Search,
} from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { EventCard } from '@/components/events/event-card';
import { Button } from '@/components/ui/button';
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
  SEARCH_DEBOUNCE_MS,
} from '@/lib/constants';
import { categoriesService } from '@/services/categories.service';
import { eventsService } from '@/services/events.service';
import type { Category } from '@/types/category';
import type { EventItem } from '@/types/event';

interface PublicEventsBrowserProps {
  lockedCategorySlug?: string;
  syncWithUrl?: boolean;
  pageSize?: number;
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
  const urlCity = syncWithUrl ? searchParams.get('city') ?? '' : '';
  const urlPageRaw = syncWithUrl ? Number(searchParams.get('page') ?? '1') : 1;
  const urlPage =
    Number.isInteger(urlPageRaw) && urlPageRaw > 0 ? urlPageRaw : 1;

  const [keyword, setKeyword] = React.useState(urlQ);
  const [debouncedKeyword, setDebouncedKeyword] = React.useState(urlQ);
  const [categorySlug, setCategorySlug] = React.useState(
    lockedCategorySlug ?? urlCategory,
  );
  const [city, setCity] = React.useState(urlCity);
  const [debouncedCity, setDebouncedCity] = React.useState(urlCity);
  const [page, setPage] = React.useState(urlPage);

  const buildUrlKey = (
    qVal: string,
    catVal: string,
    cityVal: string,
    pageVal: number,
  ) => `${qVal}|${catVal}|${cityVal}|${pageVal}`;

  // Sync draft state only when external navigation changes URL search params
  const urlSyncKey = syncWithUrl
    ? buildUrlKey(urlQ, urlCategory, urlCity, urlPage)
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
      setCity(urlCity);
      setDebouncedCity(urlCity);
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
    (next: { q?: string; category?: string; city?: string; page?: number }) => {
      if (!syncWithUrl) return;
      const normalizedQ = next.q?.trim() ?? '';
      const normalizedCat = !lockedCategorySlug ? (next.category ?? '') : '';
      const normalizedCity = next.city?.trim() ?? '';
      const normalizedPage = next.page && next.page > 1 ? next.page : 1;

      const params = new URLSearchParams();
      if (normalizedQ) params.set('q', normalizedQ);
      if (normalizedCat) params.set('category', normalizedCat);
      if (normalizedCity) params.set('city', normalizedCity);
      if (normalizedPage > 1) params.set('page', String(normalizedPage));

      const nextUrlKey = buildUrlKey(
        normalizedQ,
        normalizedCat,
        normalizedCity,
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
      const nextCity = city.trim();
      setDebouncedKeyword(nextQ);
      setDebouncedCity(nextCity);

      if (syncWithUrl) {
        const currentUrlKey = buildUrlKey(
          urlQ,
          lockedCategorySlug ? '' : urlCategory,
          urlCity,
          urlPage,
        );
        const targetUrlKey = buildUrlKey(
          nextQ,
          lockedCategorySlug ? '' : categorySlug,
          nextCity,
          page,
        );
        if (currentUrlKey !== targetUrlKey) {
          updateUrlParams({
            q: nextQ,
            category: lockedCategorySlug ?? categorySlug,
            city: nextCity,
            page,
          });
        }
      }
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [
    keyword,
    city,
    categorySlug,
    lockedCategorySlug,
    page,
    syncWithUrl,
    urlQ,
    urlCategory,
    urlCity,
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
          city: debouncedCity || undefined,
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
    debouncedCity,
    page,
    pageSize,
  ]);

  const activeCategoryValue = lockedCategorySlug ?? categorySlug;
  const selectedCategoryLabel =
    categories.find((cat) => cat.slug === categorySlug)?.name ??
    'Tất cả danh mục';
  const hasFilters = Boolean(
    keyword.trim() || city.trim() || (!lockedCategorySlug && categorySlug),
  );

  function handleReset() {
    setKeyword('');
    setDebouncedKeyword('');
    setCity('');
    setDebouncedCity('');
    if (!lockedCategorySlug) {
      setCategorySlug('');
    }
    setPage(1);
    updateUrlParams({});
  }

  return (
    <div className="space-y-6">
      {/* Thanh lọc */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={keyword}
            onChange={(e) => {
              setKeyword(e.target.value);
              setPage(1);
            }}
            placeholder="Tìm theo tên sự kiện, địa điểm..."
            className="pl-9"
          />
        </div>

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
                city: city.trim(),
                page: 1,
              });
            }}
          >
            <SelectTrigger className="w-full md:w-52">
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

        <div className="relative w-full md:w-48">
          <MapPin className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            placeholder="Thành phố..."
            className="pl-9"
          />
        </div>

        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="shrink-0"
          >
            <RotateCcw className="size-4" />
            Xóa lọc
          </Button>
        ) : null}
      </div>

      {/* Kết quả */}
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="space-y-3 overflow-hidden rounded-xl border border-border p-4"
            >
              <Skeleton className="aspect-[16/10] w-full rounded-lg" />
              <Skeleton className="h-5 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 px-6 py-16 text-center">
          <p className="text-base font-semibold text-foreground">
            Chưa có sự kiện nào phù hợp
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Thử thay đổi từ khóa tìm kiếm hoặc chọn danh mục / thành phố khác.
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
        </div>
      ) : (
        <>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          {meta.pageCount > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">
                Hiển thị trang {meta.page} / {meta.pageCount} ({meta.total} sự
                kiện)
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
                      city: city.trim(),
                      page: nextPage,
                    });
                  }}
                >
                  <ChevronLeft className="size-4" />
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
                      city: city.trim(),
                      page: nextPage,
                    });
                  }}
                >
                  Trang sau
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
