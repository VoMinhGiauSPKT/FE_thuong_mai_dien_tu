'use client';

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  Hash,
  Loader2,
  PauseCircle,
  Pencil,
  PlayCircle,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { MarkdownRenderer } from '@/components/shared/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { formatDateTime } from '@/lib/format';
import { categoriesService } from '@/services/categories.service';
import type { Category } from '@/types/category';

export function CategoryDetailClient({ categoryId }: { categoryId: number }) {
  const isValidId = Number.isInteger(categoryId) && categoryId > 0;
  const [category, setCategory] = React.useState<Category | null>(null);
  const [loading, setLoading] = React.useState(isValidId);
  const [error, setError] = React.useState<string | null>(
    isValidId ? null : 'Mã danh mục không hợp lệ',
  );
  const [toggling, setToggling] = React.useState(false);

  React.useEffect(() => {
    if (!isValidId) return;
    let ignore = false;

    async function loadDetail() {
      try {
        const data = await categoriesService.getAdminCategoryById(categoryId);
        if (!ignore) {
          setCategory(data);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        const msg =
          err instanceof Error ? err.message : 'Không thể tải danh mục';
        setError(msg);
        toast.error(msg);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadDetail();

    return () => {
      ignore = true;
    };
  }, [categoryId, isValidId]);

  async function handleToggleActive() {
    if (!category) return;
    setToggling(true);
    try {
      const res = await categoriesService.updateCategory(category.id, {
        isActive: !category.isActive,
      });
      setCategory(res.category);
      toast.success(res.message);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể thay đổi trạng thái danh mục',
      );
    } finally {
      setToggling(false);
    }
  }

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

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Chi tiết Danh mục
          </h1>
          <p className="text-sm text-muted-foreground">
            Thông tin đầy đủ của danh mục sự kiện trên hệ thống.
          </p>
        </div>

        <Link
          href="/admin/catalog"
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          <ArrowLeft className="size-4" />
          Quay lại
        </Link>
      </div>

      <div className="space-y-5 rounded-xl border border-border bg-card p-6 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <FolderKanban className="size-5 text-primary" />
            <h2 className="text-lg font-semibold">{category.name}</h2>
          </div>
          {category.isActive ? (
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-50 text-emerald-700"
            >
              <CheckCircle2 className="size-3" />
              Hoạt động
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="border-slate-200 bg-slate-50 text-slate-600"
            >
              <PauseCircle className="size-3" />
              Tạm ngừng
            </Badge>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <Hash className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Mã số</p>
              <p className="font-mono font-medium">#{category.id}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <FolderKanban className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Slug đường dẫn</p>
              <p className="font-mono text-xs font-medium">{category.slug}</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Ngày tạo</p>
              <p className="font-medium">
                {formatDateTime(category.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Cập nhật lúc</p>
              <p className="font-medium">
                {formatDateTime(category.updatedAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground">Mô tả</p>
          <div className="max-h-80 overflow-y-auto rounded-lg border border-border bg-muted/30 p-3.5">
            <MarkdownRenderer
              content={category.description}
              fallback="Chưa có mô tả"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={toggling}
            onClick={() => void handleToggleActive()}
          >
            {toggling ? (
              <Loader2 className="size-4 animate-spin" />
            ) : category.isActive ? (
              <PauseCircle className="size-4" />
            ) : (
              <PlayCircle className="size-4" />
            )}
            {category.isActive ? 'Tạm ngừng' : 'Hoạt động lại'}
          </Button>

          <Link
            href={`/admin/catalog/${category.id}/edit`}
            className={buttonVariants({ variant: 'default' })}
          >
            <Pencil className="size-4" />
            Chỉnh sửa
          </Link>
        </div>
      </div>
    </div>
  );
}
