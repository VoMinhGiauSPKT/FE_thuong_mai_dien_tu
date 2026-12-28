'use client';

import { FolderKanban, Loader2, MapPin, Search, X } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Input } from '@/components/ui/input';
import { SEARCH_DEBOUNCE_MS } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import { searchService } from '@/services/search.service';
import type { SearchSuggestionsResponse } from '@/types/search';
import { cn } from 'cn';

interface NavbarLiveSearchProps {
  query: string;
  onQueryChange: (value: string) => void;
  onNavigate?: () => void;
  className?: string;
}

export function NavbarLiveSearch({
  query,
  onQueryChange,
  onNavigate,
  className,
}: NavbarLiveSearchProps) {
  const router = useRouter();
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [results, setResults] = React.useState<SearchSuggestionsResponse>({
    categories: [],
    events: [],
  });

  const trimmedQuery = query.trim();

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  React.useEffect(() => {
    if (!trimmedQuery) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchService.getSuggestions(
          trimmedQuery,
          controller.signal,
        );
        if (!controller.signal.aborted) {
          setResults(data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setResults({ categories: [], events: [] });
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [trimmedQuery]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setOpen(false);
    onNavigate?.();
    router.push(
      trimmedQuery ? `/events?q=${encodeURIComponent(trimmedQuery)}` : '/events',
    );
  }

  function handleSelect() {
    setOpen(false);
    onNavigate?.();
  }

  const hasResults =
    results.categories.length > 0 || results.events.length > 0;
  const showDropdown = open && trimmedQuery.length > 0;

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <form onSubmit={handleSubmit} className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onFocus={() => {
            if (trimmedQuery) setOpen(true);
          }}
          onChange={(e) => {
            const nextValue = e.target.value;
            onQueryChange(nextValue);
            const hasText = nextValue.trim().length > 0;
            setOpen(hasText);
            if (!hasText) {
              setLoading(false);
              setResults({ categories: [], events: [] });
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder="Tìm sự kiện, danh mục, địa điểm..."
          className="h-9 w-full pr-8 pl-9 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
        />
        {query ? (
          <button
            type="button"
            aria-label="Xóa từ khóa tìm kiếm"
            onClick={() => {
              onQueryChange('');
              setOpen(false);
              setLoading(false);
              setResults({ categories: [], events: [] });
            }}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </form>

      {showDropdown ? (
        <div className="absolute top-full right-0 left-0 z-50 mt-1.5 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg">
          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-6 text-xs text-muted-foreground">
              <Loader2 className="size-4 animate-spin text-primary" />
              Đang tìm kiếm...
            </div>
          ) : !hasResults ? (
            <div className="px-4 py-6 text-center text-xs text-muted-foreground">
              Không tìm thấy danh mục hay sự kiện phù hợp.
            </div>
          ) : (
            <div className="max-h-96 divide-y divide-border overflow-y-auto">
              {results.categories.length > 0 ? (
                <div className="p-2">
                  <p className="px-2 py-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    Danh mục
                  </p>
                  <div className="space-y-0.5">
                    {results.categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/categories/${cat.slug}`}
                        onClick={handleSelect}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
                      >
                        <FolderKanban className="size-4 shrink-0 text-primary" />
                        <span className="truncate font-medium">{cat.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}

              {results.events.length > 0 ? (
                <div className="p-2">
                  <p className="px-2 py-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    Sự kiện
                  </p>
                  <div className="space-y-1">
                    {results.events.map((evt) => (
                      <Link
                        key={evt.id}
                        href={`/events/${evt.slug}`}
                        onClick={handleSelect}
                        className="flex items-center gap-3 rounded-lg px-2.5 py-2 hover:bg-accent hover:text-accent-foreground"
                      >
                        <FallbackImage
                          src={evt.bannerUrl}
                          alt={evt.title}
                          className="size-11 shrink-0 rounded-md border border-border object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {evt.title}
                          </p>
                          <p className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                            <MapPin className="size-3 shrink-0 text-primary" />
                            <span>{evt.city}</span>
                            <span>•</span>
                            <span className="truncate">
                              {formatDateTime(evt.startTime)}
                            </span>
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          )}

          <Link
            href={`/events?q=${encodeURIComponent(trimmedQuery)}`}
            onClick={handleSelect}
            className="flex items-center justify-center border-t border-border bg-muted/40 px-3 py-2 text-xs font-medium text-primary hover:bg-muted"
          >
            Xem tất cả kết quả cho &ldquo;{trimmedQuery}&rdquo;
          </Link>
        </div>
      ) : null}
    </div>
  );
}

