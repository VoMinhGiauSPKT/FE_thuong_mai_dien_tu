'use client';

import { cn } from 'cn';
import {
  Check,
  ChevronDown,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { Button } from '@/components/ui/button';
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
        <CommandEmpty>Không tìm thấy địa điểm phù hợp.</CommandEmpty>
        <CommandGroup>
          <CommandItem
            value="Tất cả địa điểm"
            onSelect={() => handleSelectCity('')}
            className={cn(
              'min-h-10 cursor-pointer rounded-lg px-3',
              !selectedCity && 'bg-accent font-medium text-primary',
            )}
          >
            <MapPin className="size-4 shrink-0 text-primary" />
            <span>Tất cả địa điểm</span>
            {!selectedCity ? (
              <Check className="ml-auto size-4 text-primary" />
            ) : null}
          </CommandItem>

          {cities.map((cityName) => {
            const isActive = selectedCity === cityName;
            return (
              <CommandItem
                key={cityName}
                value={cityName}
                onSelect={() => handleSelectCity(cityName)}
                className={cn(
                  'min-h-10 cursor-pointer rounded-lg px-3',
                  isActive && 'bg-accent font-medium text-primary',
                )}
              >
                <MapPin className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{cityName}</span>
                {isActive ? (
                  <Check className="ml-auto size-4 text-primary" />
                ) : null}
              </CommandItem>
            );
          })}
        </CommandGroup>
      </CommandList>
    </Command>
  );

  const cityTriggerButton = (
    <button
      type="button"
      className={cn(
        'flex h-11 w-full items-center justify-between gap-2 rounded-xl border border-transparent bg-secondary px-3.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary/80 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none md:h-10 md:w-52 md:shrink-0 md:rounded-lg md:bg-transparent md:hover:bg-secondary/70',
        selectedCity && 'text-primary',
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <MapPin className="size-4 shrink-0 text-primary" />
        <span className="truncate">{cityLabel}</span>
      </span>
      <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
    </button>
  );

  return (
    <section className="space-y-2.5">
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2.5 rounded-2xl border border-border bg-card p-2.5 shadow-xs md:flex-row md:items-center md:gap-2 md:p-2"
      >
        {/* Chọn thành phố: Popover trên Desktop, Bottom Sheet trên Mobile */}
        {isMobile ? (
          <Sheet open={cityOpen} onOpenChange={setCityOpen}>
            <SheetTrigger render={cityTriggerButton} />
            <SheetContent
              side="bottom"
              className="rounded-t-2xl pb-6"
            >
              <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-border" />
              <SheetHeader className="border-b border-border pb-3">
                <SheetTitle>Chọn địa điểm</SheetTitle>
              </SheetHeader>
              <div className="px-3">{cityCommandList}</div>
            </SheetContent>
          </Sheet>
        ) : (
          <Popover open={cityOpen} onOpenChange={setCityOpen}>
            <PopoverTrigger render={cityTriggerButton} />
            <PopoverContent align="start" className="w-72 p-1.5">
              {cityCommandList}
            </PopoverContent>
          </Popover>
        )}

        <div className="hidden h-6 w-px shrink-0 bg-border md:block" />

        {/* Ô nhập từ khóa + Nút Tìm kiếm Cam CTA */}
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm kiếm sự kiện, workshop, địa điểm..."
              className="h-11 border-border bg-secondary/40 pr-8 pl-9 text-sm placeholder:text-[#94A3B8] focus-visible:bg-card md:h-10 md:border-transparent md:bg-transparent md:shadow-none md:focus-visible:border-transparent md:focus-visible:ring-0 [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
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

          <Button
            type="submit"
            className="h-11 shrink-0 rounded-xl bg-cta px-4 text-sm font-semibold text-cta-foreground hover:bg-cta-hover md:h-10 md:rounded-lg md:px-5"
          >
            <Search className="size-4 md:hidden" />
            <span>Tìm kiếm</span>
          </Button>
        </div>
      </form>

      {selectedCity ? (
        <div className="flex items-center">
          <button
            type="button"
            onClick={() => onCityChange('')}
            className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-accent px-3 py-1 text-xs font-medium text-primary transition-colors hover:bg-primary/15"
          >
            <span>Địa điểm: {selectedCity}</span>
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}
    </section>
  );
}
