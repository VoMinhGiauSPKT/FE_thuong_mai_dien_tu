'use client';

import { cn } from 'cn';
import { Check, ChevronDown, Filter, MapPin, RotateCcw, X } from 'lucide-react';
import * as React from 'react';
import { DashboardDaysToggle } from '@/components/shared/dashboard-days-toggle';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { DashboardDays } from '@/types/dashboard';

export function AdminDashboardFilters({
  days,
  onDaysChange,
  categoryOptions,
  selectedCategoryId,
  onSelectCategoryId,
  cityOptions,
  selectedCity,
  onSelectCity,
}: {
  days: DashboardDays;
  onDaysChange: (days: DashboardDays) => void;
  categoryOptions: Array<{ id: number; name: string }>;
  selectedCategoryId: number | null;
  onSelectCategoryId: (id: number | null) => void;
  cityOptions: string[];
  selectedCity: string | null;
  onSelectCity: (city: string | null) => void;
}) {
  const [cityPopoverOpen, setCityPopoverOpen] = React.useState(false);

  const selectedCategoryName =
    categoryOptions.find((c) => c.id === selectedCategoryId)?.name ??
    'Tất cả danh mục';
  const hasCrossFilters = Boolean(selectedCategoryId || selectedCity);

  return (
    <>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Admin BI Dashboard
          </h1>
          <p className="text-xs text-muted-foreground">
            Phân tích đa chiều doanh thu, địa lý đơn hàng và tương tác
            Cross-filter.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={selectedCategoryId ? String(selectedCategoryId) : 'ALL'}
            onValueChange={(val) => {
              if (!val || val === 'ALL') {
                onSelectCategoryId(null);
              } else {
                onSelectCategoryId(Number(val));
              }
            }}
          >
            <SelectTrigger className="h-9 w-44 bg-card">
              <SelectValue>{selectedCategoryName}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả danh mục</SelectItem>
              {categoryOptions.map((cat) => (
                <SelectItem key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Popover open={cityPopoverOpen} onOpenChange={setCityPopoverOpen}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    'h-9 w-44 justify-between bg-card font-normal',
                    selectedCity && 'border-primary/40 text-primary',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <MapPin className="size-3.5 shrink-0" />
                    <span className="truncate">
                      {selectedCity || 'Tất cả thành phố'}
                    </span>
                  </span>
                  <ChevronDown className="size-3.5 shrink-0 opacity-60" />
                </Button>
              }
            />
            <PopoverContent align="end" className="w-60 p-1">
              <Command>
                <CommandInput placeholder="Tìm thành phố..." />
                <CommandList>
                  <CommandEmpty>Không tìm thấy thành phố.</CommandEmpty>
                  <CommandGroup>
                    <CommandItem
                      value="Tất cả thành phố"
                      onSelect={() => {
                        onSelectCity(null);
                        setCityPopoverOpen(false);
                      }}
                    >
                      <span>Tất cả thành phố</span>
                      {!selectedCity ? (
                        <Check className="ml-auto size-3.5 text-primary" />
                      ) : null}
                    </CommandItem>
                    {cityOptions.map((c) => (
                      <CommandItem
                        key={c}
                        value={c}
                        onSelect={() => {
                          onSelectCity(c);
                          setCityPopoverOpen(false);
                        }}
                      >
                        <span>{c}</span>
                        {selectedCity === c ? (
                          <Check className="ml-auto size-3.5 text-primary" />
                        ) : null}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>

          <DashboardDaysToggle value={days} onChange={onDaysChange} />
        </div>
      </div>

      {hasCrossFilters ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-primary/20 bg-accent/60 px-3 py-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-primary">
            <Filter className="size-3.5" />
            Cross-filter đang bật:
          </span>
          {selectedCategoryId ? (
            <Badge
              variant="outline"
              className="gap-1 border-primary/30 bg-card text-primary"
            >
              Danh mục: {selectedCategoryName}
              <button
                type="button"
                aria-label="Gỡ lọc danh mục"
                onClick={() => onSelectCategoryId(null)}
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
                onClick={() => onSelectCity(null)}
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
              onSelectCategoryId(null);
              onSelectCity(null);
            }}
            className="ml-auto gap-1 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="size-3" />
            Xóa tất cả
          </Button>
        </div>
      ) : null}
    </>
  );
}
