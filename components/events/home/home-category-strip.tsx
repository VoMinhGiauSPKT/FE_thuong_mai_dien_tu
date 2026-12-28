'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Category } from '@/types/category';

interface HomeCategoryStripProps {
  categories: Category[];
  activeSlug: string;
  onSelectCategory: (slug: string) => void;
  loading?: boolean;
}

export function HomeCategoryStrip({
  categories,
  activeSlug,
  onSelectCategory,
  loading = false,
}: HomeCategoryStripProps) {
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const [canScrollRight, setCanScrollRight] = React.useState(false);

  React.useEffect(() => {
    const el = listRef.current;
    if (!el) return;

    const updateScrollState = () => {
      setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };

    const rafId = window.requestAnimationFrame(updateScrollState);
    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);

    return () => {
      window.cancelAnimationFrame(rafId);
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [categories]);

  if (loading) {
    return (
      <section className="flex gap-5 overflow-hidden border-b border-border pb-2.5">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-5 w-20 shrink-0 rounded-md" />
        ))}
      </section>
    );
  }

  if (categories.length === 0) {
    return null;
  }

  const activeCategory = categories.find((cat) => cat.slug === activeSlug);

  function handleScrollRight() {
    listRef.current?.scrollBy({ left: 260, behavior: 'smooth' });
  }

  return (
    <section aria-label="Danh mục sự kiện" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
          Danh mục sự kiện
        </h2>

        <Link
          href={activeCategory ? `/categories/${activeCategory.slug}` : '/events'}
          className="text-xs font-semibold text-primary hover:underline sm:text-sm"
        >
          {activeCategory ? `Xem ${activeCategory.name}` : 'Xem tất cả'}
        </Link>
      </div>

      <div className="relative">
        <Tabs
          value={activeSlug || 'ALL'}
          onValueChange={(value) => {
            onSelectCategory(!value || value === 'ALL' ? '' : String(value));
          }}
        >
          <TabsList ref={listRef} className={canScrollRight ? 'pr-12' : undefined}>
            <TabsTrigger value="ALL">Tất cả</TabsTrigger>
            {categories.map((cat) => (
              <TabsTrigger key={cat.id} value={cat.slug}>
                {cat.name}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {canScrollRight ? (
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center bg-gradient-to-l from-background via-background/90 to-transparent pl-8">
            <Button
              type="button"
              variant="secondary"
              size="icon-sm"
              onClick={handleScrollRight}
              aria-label="Xem thêm danh mục"
              className="pointer-events-auto mb-1 rounded-full shadow-xs"
            >
              <ArrowRight className="size-4" />
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
