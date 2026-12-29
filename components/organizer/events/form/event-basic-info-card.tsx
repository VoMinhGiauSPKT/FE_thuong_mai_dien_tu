'use client';

import { MarkdownEditor } from '@/components/shared/markdown-editor';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  MAX_EVENT_DESCRIPTION_WORDS,
  MAX_HOTLINE_LENGTH,
} from '@/lib/constants';

export interface CategoryOption {
  value: string;
  label: string;
}

export function EventBasicInfoCard({
  title,
  categoryId,
  hotline,
  description,
  categoryOptions,
  loadingCategories,
  disabled,
  onTitleChange,
  onCategoryChange,
  onHotlineChange,
  onDescriptionChange,
}: {
  title: string;
  categoryId: string;
  hotline: string;
  description: string;
  categoryOptions: CategoryOption[];
  loadingCategories: boolean;
  disabled: boolean;
  onTitleChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onHotlineChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
}) {
  const selectedCategoryLabel =
    categoryOptions.find((item) => item.value === categoryId)?.label ?? '';

  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle>Thông tin &amp; Mô tả sự kiện</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="event-title">
            Tên sự kiện <span className="text-destructive">*</span>
          </Label>
          <Input
            id="event-title"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="VD: Đêm Nhạc Acoustic Sài Gòn"
            maxLength={255}
            disabled={disabled}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="event-category">
            Danh mục <span className="text-destructive">*</span>
          </Label>
          <Select
            value={categoryId}
            onValueChange={(value) => onCategoryChange(value ?? '')}
            disabled={disabled || loadingCategories}
          >
            <SelectTrigger id="event-category" className="w-full">
              <SelectValue>
                {selectedCategoryLabel ||
                  (loadingCategories
                    ? 'Đang tải danh mục...'
                    : 'Chọn danh mục')}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {categoryOptions.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="event-hotline">
            Hotline hỗ trợ sự kiện{' '}
            <span className="font-normal text-muted-foreground">
              (tùy chọn)
            </span>
          </Label>
          <Input
            id="event-hotline"
            type="tel"
            value={hotline}
            onChange={(e) => onHotlineChange(e.target.value)}
            placeholder="VD: 1900 1234 hoặc 0901 234 567"
            maxLength={MAX_HOTLINE_LENGTH}
            disabled={disabled}
          />
          <p className="text-xs text-muted-foreground">
            Hiển thị trên vé và mã QR cho người tham dự. Bỏ trống sẽ dùng SĐT
            tài khoản Nhà tổ chức (nếu có).
          </p>
        </div>

        <Separator />

        <div className="space-y-1.5">
          <Label htmlFor="event-description">
            Mô tả chi tiết <span className="text-destructive">*</span>
          </Label>
          <MarkdownEditor
            id="event-description"
            value={description}
            onChange={onDescriptionChange}
            maxWords={MAX_EVENT_DESCRIPTION_WORDS}
            height={380}
            placeholder="Giới thiệu nội dung chương trình, nghệ sĩ tham gia, lưu ý khi tham dự..."
            disabled={disabled}
          />
        </div>
      </CardContent>
    </Card>
  );
}
