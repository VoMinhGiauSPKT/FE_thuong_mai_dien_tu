'use client';

import { Download, Loader2, RotateCcw, X } from 'lucide-react';
import { DashboardDatePicker } from '@/components/shared/dashboard-date-picker';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { DatePreset } from '@/types/dashboard';

interface AdminDashboardToolbarProps {
  preset: DatePreset;
  from: string;
  to: string;
  onSelectPreset: (preset: Exclude<DatePreset, 'custom'>) => void;
  onApplyCustomRange: (from: string, to: string) => void;
  categories: Array<{ id: number; name: string; slug: string }>;
  selectedCategorySlug: string | null;
  onSelectCategorySlug: (slug: string | null) => void;
  selectedCity: string | null;
  onClearCity: () => void;
  onExportExcel: () => void;
  exporting: boolean;
  canExport: boolean;
}

export function AdminDashboardToolbar({
  preset,
  from,
  to,
  onSelectPreset,
  onApplyCustomRange,
  categories,
  selectedCategorySlug,
  onSelectCategorySlug,
  selectedCity,
  onClearCity,
  onExportExcel,
  exporting,
  canExport,
}: AdminDashboardToolbarProps) {
  const selectedCategoryName =
    categories.find((c) => c.slug === selectedCategorySlug)?.name ??
    'Tất cả danh mục';
  const hasActiveFilter = Boolean(selectedCategorySlug || selectedCity);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Admin BI Dashboard
          </h1>
          <p className="text-xs text-muted-foreground">
            Tổng quan doanh thu, lợi nhuận, địa lý đơn hàng và phễu chuyển đổi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DashboardDatePicker
            preset={preset}
            from={from}
            to={to}
            onSelectPreset={onSelectPreset}
            onApplyCustomRange={onApplyCustomRange}
          />

          <Select
            value={selectedCategorySlug ?? 'ALL'}
            onValueChange={(val) => {
              if (!val || val === 'ALL') {
                onSelectCategorySlug(null);
              } else {
                onSelectCategorySlug(val);
              }
            }}
          >
            <SelectTrigger className="h-9 w-48 bg-card">
              <SelectValue>{selectedCategoryName}</SelectValue>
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

          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={!canExport || exporting}
            onClick={onExportExcel}
            className="h-9 bg-card"
          >
            {exporting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Download className="size-4" />
            )}
            {exporting ? 'Đang xuất...' : 'Xuất Excel'}
          </Button>
        </div>
      </div>

      {hasActiveFilter ? (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {selectedCategorySlug ? (
            <Badge
              variant="outline"
              className="gap-1 border-primary/30 bg-card text-primary"
            >
              Danh mục: {selectedCategoryName}
              <button
                type="button"
                aria-label="Gỡ lọc danh mục"
                onClick={() => onSelectCategorySlug(null)}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
          {selectedCity ? (
            <Badge
              variant="outline"
              className="gap-1 border-cta/40 bg-cta-soft text-cta-soft-foreground"
            >
              Thành phố: {selectedCity}
              <button
                type="button"
                aria-label="Gỡ lọc thành phố"
                onClick={onClearCity}
              >
                <X className="size-3" />
              </button>
            </Badge>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => {
              onSelectCategorySlug(null);
              onClearCity();
            }}
            className="gap-1 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            Xóa lọc
          </Button>
        </div>
      ) : null}
    </div>
  );
}
