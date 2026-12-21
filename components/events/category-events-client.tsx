'use client';

import { ArrowLeft, FolderKanban, PauseCircle } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { PublicEventsBrowser } from '@/components/events/public-events-browser';
import { MarkdownRenderer } from '@/components/shared/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { categoriesService } from '@/services/categories.service';
import type { Category } from '@/types/category';

export function CategoryEventsClient({ slug }: { slug: string }) {
  const [category, setCategory] = React.useState<Category | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let ignore = false;

    async function loadCategory() {
      setLoading(true);
      setError(null);
      try {
        const data = await categoriesService.getPublicCategoryBySlug(slug);
        if (!ignore) {
          setCategory(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : 'Không tìm thấy danh mục',
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadCategory();

    return () => {
      ignore = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-24 w-full rounded-xl" />
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-card p-8">
          <h1 className="text-lg font-semibold">Không tìm thấy danh mục</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {error || 'Danh mục này không tồn tại trên hệ thống.'}
          </p>
          <Link
            href="/events"
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
              className: 'mt-4',
            })}
          >
            <ArrowLeft className="size-4" />
            Xem tất cả sự kiện
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-border bg-gradient-to-r from-primary/10 via-primary/5 to-background p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary">
                <FolderKanban className="size-4" />
                Danh mục sự kiện
              </span>
              {!category.isActive ? (
                <Badge
                  variant="outline"
                  className="border-amber-200 bg-amber-50 text-amber-700"
                >
                  <PauseCircle className="size-3" />
                  Danh mục này hiện tạm ngừng nhận sự kiện mới
                </Badge>
              ) : null}
            </div>
            <h1 className="text-2xl font-bold tracking-tight">
              {category.name}
            </h1>
            {category.description ? (
              <MarkdownRenderer
                content={category.description}
                className="max-w-3xl text-muted-foreground"
              />
            ) : null}
          </div>

          <Link
            href="/events"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            <ArrowLeft className="size-4" />
            Tất cả sự kiện
          </Link>
        </div>
      </div>

      <PublicEventsBrowser lockedCategorySlug={slug} syncWithUrl />
    </div>
  );
}
