'use client';

import { ArrowRight, FolderKanban, Sparkles } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { PublicEventsBrowser } from '@/components/events/public-events-browser';
import { buttonVariants } from '@/components/ui/button';
import { categoriesService } from '@/services/categories.service';
import type { Category } from '@/types/category';

export function HomeShowcase() {
  const [categories, setCategories] = React.useState<Category[]>([]);

  React.useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const data = await categoriesService.getPublicCategories();
        if (!ignore) {
          setCategories(data);
        }
      } catch {
        // Non-blocking
      }
    }

    void loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6">
      {/* Hero Banner */}
      <section className="rounded-2xl border border-border bg-gradient-to-br from-primary/12 via-background to-primary/5 px-6 py-10 sm:px-10 sm:py-12">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" />
            Nền tảng sự kiện & đặt vé trực tuyến
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Khám phá sự kiện nổi bật và đặt vé nhanh chóng
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Tìm kiếm đêm nhạc, workshop, hội thảo theo danh mục, thành phố và
            xem vị trí địa điểm trực quan trên bản đồ.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link href="/events" className={buttonVariants({ size: 'default' })}>
              Khám phá sự kiện
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Lối tắt theo danh mục */}
      {categories.length > 0 ? (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <FolderKanban className="size-4 text-primary" />
            Khám phá theo danh mục
          </h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categories/${cat.slug}`}
                className={buttonVariants({
                  variant: 'outline',
                  size: 'sm',
                  className: 'rounded-full',
                })}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Grid sự kiện */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Sự kiện đang mở
            </h2>
            <p className="text-sm text-muted-foreground">
              Lọc nhanh theo từ khóa, danh mục hoặc thành phố.
            </p>
          </div>
          <Link
            href="/events"
            className={buttonVariants({ variant: 'ghost', size: 'sm' })}
          >
            Xem tất cả
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <PublicEventsBrowser pageSize={6} />
      </section>
    </div>
  );
}
