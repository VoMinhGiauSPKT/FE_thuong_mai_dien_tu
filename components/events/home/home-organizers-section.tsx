'use client';

import Link from 'next/link';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel';

export interface OrganizerHighlight {
  id: number;
  name: string;
  eventCount: number;
  coverUrl: string | null;
}

interface HomeOrganizersSectionProps {
  organizers: OrganizerHighlight[];
}

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'EH';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export function HomeOrganizersSection({
  organizers,
}: HomeOrganizersSectionProps) {
  if (organizers.length < 2) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div className="space-y-0.5">
        <h2 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
          Nhà tổ chức trên DGT Events
        </h2>
        <p className="text-xs text-muted-foreground sm:text-sm">
          Các đơn vị tổ chức sự kiện &amp; workshop đang mở bán vé.
        </p>
      </div>

      <Carousel opts={{ align: 'start' }} className="w-full">
        <CarouselContent className="-ml-3 sm:-ml-4">
          {organizers.map((org) => (
            <CarouselItem
              key={org.id}
              className="basis-[66%] pl-3 sm:basis-[42%] sm:pl-4 lg:basis-1/4"
            >
              <Link
                href={`/events?q=${encodeURIComponent(org.name)}`}
                className="group block rounded-2xl border border-border bg-card p-2 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="rounded-xl border border-dashed border-indigo-200 p-2">
                  <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
                    <FallbackImage
                      src={org.coverUrl}
                      alt={org.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>

                  <div className="-mt-6 flex flex-col items-center px-2 pb-2 text-center">
                    <Avatar
                      size="lg"
                      className="size-12 border-2 border-card bg-accent shadow-xs ring-2 ring-primary/20"
                    >
                      <AvatarFallback className="bg-accent text-xs font-bold text-primary">
                        {getInitials(org.name)}
                      </AvatarFallback>
                    </Avatar>

                    <h3 className="mt-2 line-clamp-1 text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                      {org.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {org.eventCount} sự kiện đang mở
                    </p>
                  </div>
                </div>
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>

        {organizers.length > 4 ? (
          <>
            <CarouselPrevious className="-left-3 hidden size-9 border-border bg-card text-foreground shadow-sm hover:border-primary/40 hover:text-primary md:inline-flex" />
            <CarouselNext className="-right-3 hidden size-9 border-border bg-card text-foreground shadow-sm hover:border-primary/40 hover:text-primary md:inline-flex" />
          </>
        ) : null}
      </Carousel>
    </section>
  );
}
