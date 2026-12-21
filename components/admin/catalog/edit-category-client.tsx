'use client';

import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { CategoryForm } from '@/components/admin/catalog/category-form';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { categoriesService } from '@/services/categories.service';
import type { Category } from '@/types/category';

export function EditCategoryClient({ categoryId }: { categoryId: number }) {
  const isValidId = Number.isInteger(categoryId) && categoryId > 0;
  const [category, setCategory] = React.useState<Category | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã danh mục không hợp lệ',
  );

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadCategory() {
      try {
        const data = await categoriesService.getAdminCategoryById(categoryId);
        if (!ignore) {
          setCategory(data);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error
            ? err.message
            : 'Không thể tải thông tin danh mục';
        setError(msg);
        toast.error(msg);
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
  }, [categoryId, isValidId]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-2xl space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-72 w-full rounded-xl" />
      </div>
    );
  }

  if (error || !category) {
    return (
      <div className="mx-auto w-full max-w-lg rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm font-medium text-destructive">
          {error || 'Không tìm thấy danh mục'}
        </p>
        <Link
          href="/admin/catalog"
          className={buttonVariants({
            variant: 'outline',
            size: 'sm',
            className: 'mt-4',
          })}
        >
          <ArrowLeft className="size-4" />
          Quay lại danh sách danh mục
        </Link>
      </div>
    );
  }

  return <CategoryForm initialCategory={category} />;
}
