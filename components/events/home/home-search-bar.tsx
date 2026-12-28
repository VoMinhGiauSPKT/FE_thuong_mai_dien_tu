'use client';

import { cn } from 'cn';
import { ChevronDown, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useIsMobile } from '@/hooks/use-mobile';

interface HomeSearchBarProps {
  selectedCity: string;
  onCityChange: (city: string) => void;
  cities: string[];
}

export function HomeSearchBar({
  selectedCity,
  onCityChange,
  cities,
}: HomeSearchBarProps) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const [keyword, setKeyword] = React.useState('');
  const [cityOpen, setCityOpen] = React.useState(false);

  const cityLabel = selectedCity || 'Tất cả địa điểm';

  function handleSelectCity(nextCity: string) {
    onCityChange(nextCity);
    setCityOpen(false);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const params = new URLSearchParams();
    const trimmed = keyword.trim();
    if (trimmed) params.set('q', trimmed);
    if (selectedCity) params.set('city', selectedCity);
    const qs = params.toString();
    router.push(qs ? `/events?${qs}` : '/events');
  }

  const cityCommandList = (
    <Command className="bg-transparent">
      <CommandInput placeholder="Tìm tỉnh/thành phố..." />
      <CommandList className="max-h-64">
        <CommandEmpty>Không tìm thấy địa điểm.</CommandEmpty>
        <CommandGroup>
          <CommandItem
            value="Tất cả địa điểm"
            onSelect={() => handleSelectCity('')}
            className={cn(
              'min-h-9 cursor-pointer rounded-md px-3',
              !selectedCity && 'bg-accent font-medium text-primary',
            )}
          >
            <span>Tất cả địa điểm</span>
          </CommandItem>

          {cities.map((cityName) => {
            const isActive = selectedCity === cityName;
            return (
              <CommandItem
                key={cityName}
                value={cityName}
                onSelect={() => handleSelectCity(cityName)}
                className={cn(
                  'min-h-9 cursor-pointer rounded-md px-3',
                  isActive && 'bg-accent font-medium text-primary',
                )}
              >
                <span className="truncate">{cityName}</span>
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </Command>
  );

  const cityTriggerButton = (
    <Button
      type="button"
      variant="secondary"
      className={cn(
        'h-10 w-full justify-between px-3.5 text-sm font-medium md:w-52 md:shrink-0',
        selectedCity && 'text-primary',
      )}
    >
      <span className="truncate">{cityLabel}</span>
      <ChevronDown className="size-4 shrink-0 opacity-60" />
    </Button>
  );

  return (
    <section className="space-y-2.5">
      <Card className="p-2.5 shadow-xs">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-2 md:flex-row md:items-center"
        >
          {isMobile ? (
            <Sheet open={cityOpen} onOpenChange={setCityOpen}>
              <SheetTrigger render={cityTriggerButton} />
              <SheetContent side="bottom" className="rounded-t-2xl pb-6">
                <SheetHeader className="border-b border-border pb-3">
                  <SheetTitle>Chọn địa điểm</SheetTitle>
                </SheetHeader>
                <div className="px-3">{cityCommandList}</div>
              </SheetContent>
            </Sheet>
          ) : (
            <Popover open={cityOpen} onOpenChange={setCityOpen}>
              <PopoverTrigger render={cityTriggerButton} />
              <PopoverContent align="start" className="w-68 p-1.5">
                {cityCommandList}
              </PopoverContent>
            </Popover>
          )}

          <div className="flex flex-1 items-center gap-2">
            <div className="relative flex-1">
              <Input
                type="search"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm sự kiện, workshop..."
                className="h-10 pr-8 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
              />
              {keyword ? (
                <button
                  type="button"
                  aria-label="Xóa từ khóa"
                  onClick={() => setKeyword('')}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              ) : null}
            </div>

            <Button type="submit" className="h-10 shrink-0 px-5">
              Tìm kiếm
            </Button>
          </div>
        </form>
      </Card>

      {selectedCity ? (
        <div className="flex items-center">
          <Badge
            variant="secondary"
            className="gap-1.5 px-3 py-1 text-xs font-medium text-primary"
          >
            <span>Địa điểm: {selectedCity}</span>
            <button
              type="button"
              aria-label="Bỏ lọc địa điểm"
              onClick={() => onCityChange('')}
            >
              <X className="size-3" />
            </button>
          </Badge>
        </div>
      ) : null}
    </section>
  );
}
