'use client';

import { ArrowLeft, Loader2, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { MarkdownEditor } from '@/components/shared/markdown-editor';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SessionExpiredError } from '@/lib/api';
import { MAX_CATEGORY_DESCRIPTION_WORDS } from '@/lib/constants';
import { countWords } from '@/lib/string';
import { categoriesService } from '@/services/categories.service';
import type { Category } from '@/types/category';

interface CategoryFormProps {
  initialCategory?: Category;
}

export function CategoryForm({ initialCategory }: CategoryFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialCategory);

  const [name, setName] = React.useState(initialCategory?.name ?? '');
  const [description, setDescription] = React.useState(
    initialCategory?.description ?? '',
  );
  const [isActive, setIsActive] = React.useState(
    initialCategory?.isActive ?? true,
  );
  const [submitting, setSubmitting] = React.useState(false);

  const isOverWordLimit =
    countWords(description) > MAX_CATEGORY_DESCRIPTION_WORDS;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error('Vui lòng nhập tên danh mục');
      return;
    }

    if (isOverWordLimit) {
      toast.error(
        `Mô tả danh mục không được vượt quá ${MAX_CATEGORY_DESCRIPTION_WORDS} từ`,
      );
      return;
    }

    setSubmitting(true);

    try {
      if (isEdit && initialCategory) {
        const res = await categoriesService.updateCategory(initialCategory.id, {
          name: trimmedName,
          description: description.trim() || null,
          isActive,
        });
        toast.success(res.message);
      } else {
        const res = await categoriesService.createCategory({
          name: trimmedName,
          description: description.trim() || null,
          isActive,
        });
        toast.success(res.message);
      }

      router.push('/admin/catalog');
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể lưu danh mục',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            {isEdit ? 'Chỉnh sửa danh mục' : 'Thêm danh mục mới'}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEdit
              ? 'Cập nhật tên, mô tả hoặc trạng thái hoạt động của danh mục.'
              : 'Nhập thông tin danh mục mới (slug đường dẫn sẽ được tự động tạo).'}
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

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-4 rounded-xl border border-border bg-card p-6"
      >
        <div className="space-y-1.5">
          <Label htmlFor="category-name">
            Tên danh mục <span className="text-destructive">*</span>
          </Label>
          <Input
            id="category-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="VD: Âm nhạc, Workshop, Hội thảo..."
            maxLength={100}
            disabled={submitting}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category-description">Mô tả</Label>
          <MarkdownEditor
            id="category-description"
            value={description}
            onChange={setDescription}
            maxWords={MAX_CATEGORY_DESCRIPTION_WORDS}
            height={280}
            ariaInvalid={isOverWordLimit}
            placeholder="Mô tả chi tiết về các sự kiện thuộc danh mục này..."
            disabled={submitting}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="category-status">Trạng thái</Label>
          <Select
            value={isActive ? 'true' : 'false'}
            onValueChange={(value) => setIsActive(value === 'true')}
            disabled={submitting}
          >
            <SelectTrigger id="category-status" className="w-full">
              <SelectValue>{isActive ? 'Hoạt động' : 'Tạm ngừng'}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">Hoạt động</SelectItem>
              <SelectItem value="false">Tạm ngừng</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
          <Link
            href="/admin/catalog"
            className={buttonVariants({ variant: 'outline' })}
          >
            Hủy
          </Link>
          <Button type="submit" disabled={submitting}>
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {isEdit ? 'Lưu thay đổi' : 'Tạo danh mục'}
          </Button>
        </div>
      </form>
    </div>
  );
}
