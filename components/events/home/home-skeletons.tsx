import { Skeleton } from '@/components/ui/skeleton';

export function HomeEventsGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-2">
        <div className="space-y-1.5">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-3.5 w-60 max-w-[65vw]" />
        </div>
        <Skeleton className="h-4 w-20" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className="space-y-3 overflow-hidden rounded-2xl border border-border bg-card p-3.5"
          >
            <Skeleton className="aspect-video w-full rounded-xl" />
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-3.5 w-2/3" />
            <div className="flex items-center justify-between border-t border-border pt-2.5">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-3.5 w-14" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HomeOrganizersSkeleton() {
  return (
    <section className="space-y-4">
      <div className="space-y-1.5">
        <Skeleton className="h-6 w-52" />
        <Skeleton className="h-3.5 w-64 max-w-[70vw]" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className={
              idx < 2
                ? 'rounded-2xl border border-border bg-card p-3'
                : 'hidden rounded-2xl border border-border bg-card p-3 lg:block'
            }
          >
            <Skeleton className="aspect-video w-full rounded-lg" />
            <div className="-mt-6 flex flex-col items-center gap-2 pb-2">
              <Skeleton className="size-12 rounded-full border-2 border-card" />
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HomePastMarqueeSkeleton() {
  return (
    <section className="space-y-4">
      <div className="mx-auto flex max-w-7xl items-end justify-between gap-2 px-4 sm:px-6">
        <div className="space-y-1.5">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-3.5 w-64 max-w-[65vw]" />
        </div>
        <Skeleton className="h-4 w-20" />
      </div>

      <div className="space-y-3 overflow-hidden px-4 sm:space-y-4 sm:px-6">
        <div className="flex gap-3 sm:gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton
              key={`r1-${idx}`}
              className="aspect-video w-48 shrink-0 rounded-xl sm:w-64 lg:w-72"
            />
          ))}
        </div>
        <div className="flex gap-3 sm:gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton
              key={`r2-${idx}`}
              className="aspect-video w-48 shrink-0 rounded-xl sm:w-64 lg:w-72"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomePageFallbackSkeleton() {
  return (
    <div className="space-y-8 overflow-x-clip py-5 sm:space-y-10 sm:py-7 lg:space-y-12">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:space-y-10 sm:px-6 lg:space-y-12">
        <Skeleton className="h-24 w-full rounded-2xl md:h-14" />

        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="aspect-video w-full rounded-2xl" />
          <Skeleton className="hidden aspect-video w-full rounded-2xl md:block" />
        </div>

        <div className="flex gap-2.5 overflow-hidden">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-11 w-32 shrink-0 rounded-full" />
          ))}
        </div>

        <HomeEventsGridSkeleton count={4} />
        <HomeOrganizersSkeleton />
      </div>

      <HomePastMarqueeSkeleton />
    </div>
  );
}
