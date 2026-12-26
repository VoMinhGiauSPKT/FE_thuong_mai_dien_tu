'use client';

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const DEFAULT_PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

interface PaginationBarProps {
  page: number;
  pageCount: number;
  total: number;
  itemLabel: string;
  loading?: boolean;
  alwaysShow?: boolean;
  showTotal?: boolean;
  perPage?: number;
  pageSizeOptions?: readonly number[];
  onPerPageChange?: (nextPerPage: number) => void;
  onPageChange: (nextPage: number) => void;
}

export function PaginationBar({
  page,
  pageCount,
  total,
  itemLabel,
  loading = false,
  alwaysShow = false,
  showTotal = false,
  perPage,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  onPerPageChange,
  onPageChange,
}: PaginationBarProps) {
  if (!alwaysShow && pageCount <= 1) return null;
  if (alwaysShow && total <= 0) return null;

  const safePageCount = Math.max(pageCount, 1);
  const canPrevious = page > 1 && !loading;
  const canNext = page < safePageCount && !loading;
  const sizeOptions =
    perPage && !pageSizeOptions.includes(perPage)
      ? [...pageSizeOptions, perPage].sort((a, b) => a - b)
      : pageSizeOptions;

  return (
    <div
      className={`flex w-full flex-col-reverse items-center gap-3 pt-2 sm:flex-row sm:gap-6 ${showTotal ? 'justify-between' : 'justify-end'}`}
    >
      {showTotal ? (
        <p className="text-sm text-muted-foreground">
          Tổng <strong className="font-medium text-foreground">{total}</strong>{' '}
          {itemLabel}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
        {perPage !== undefined && onPerPageChange ? (
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium whitespace-nowrap">
              Hiển thị
            </span>
            <Select
              value={String(perPage)}
              onValueChange={(value) => {
                if (value == null) return;
                onPerPageChange(Number(value));
              }}
            >
              <SelectTrigger className="w-18" disabled={loading}>
                <SelectValue>{perPage}</SelectValue>
              </SelectTrigger>
              <SelectContent side="top">
                <SelectGroup>
                  {sizeOptions.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>
        ) : null}

        <div className="text-sm font-medium whitespace-nowrap">
          Trang {page} / {safePageCount}
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="hidden lg:flex"
            aria-label="Trang đầu"
            disabled={!canPrevious}
            onClick={() => onPageChange(1)}
          >
            <ChevronsLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Trang trước"
            disabled={!canPrevious}
            onClick={() => onPageChange(Math.max(1, page - 1))}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Trang sau"
            disabled={!canNext}
            onClick={() => onPageChange(Math.min(safePageCount, page + 1))}
          >
            <ChevronRight className="size-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="hidden lg:flex"
            aria-label="Trang cuối"
            disabled={!canNext}
            onClick={() => onPageChange(safePageCount)}
          >
            <ChevronsRight className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
