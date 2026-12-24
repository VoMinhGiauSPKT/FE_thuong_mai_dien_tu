'use client';

import { cn } from 'cn';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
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
  if (loading) {
    return (
      <section className="flex gap-2.5 overflow-hidden py-1">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-10 w-28 shrink-0 rounded-full" />
        ))}
      </section>
    );
  }

  if (categories.length === 0) {
    return null;
  }

  const activeCategory = categories.find((cat) => cat.slug === activeSlug);

  return (
    <section aria-label="Danh mục sự kiện" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
          Danh mục sự kiện
        </h2>

        {activeCategory ? (
          <Link
            href={`/categories/${activeCategory.slug}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
          >
            Xem trang {activeCategory.name}
            <ArrowRight className="size-3.5" />
          </Link>
        ) : (
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline sm:text-sm"
          >
            Xem tất cả
            <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>

      <div className="flex items-center gap-2 overflow-x-auto py-0.5 [scrollbar-width:none] sm:gap-2.5 [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => onSelectCategory('')}
          className={cn(
            'inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-all',
            !activeSlug
              ? 'border-primary bg-primary text-primary-foreground shadow-xs'
              : 'border-border bg-card text-body hover:border-primary/40 hover:text-primary',
          )}
        >
          Tất cả
        </button>

        {categories.map((cat) => {
          const isActive = activeSlug === cat.slug;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(isActive ? '' : cat.slug)}
              className={cn(
                'inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-all',
                isActive
                  ? 'border-primary bg-accent text-primary ring-1 ring-primary/20'
                  : 'border-border bg-card text-body hover:border-primary/40 hover:text-foreground',
              )}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </section>
  );
}
