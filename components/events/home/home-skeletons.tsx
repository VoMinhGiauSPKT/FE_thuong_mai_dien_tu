import { Skeleton } from '@/components/ui/skeleton';

export function HomeFeaturedEventsSkeleton() {
  return (
    <section className="space-y-5">
      <div className="flex items-end justify-between gap-2">
        <div className="space-y-1.5">
          <Skeleton className="h-7 w-44" />
          <Skeleton className="h-4 w-64" />
        </div>
        <Skeleton className="h-4 w-32" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="space-y-2.5 rounded-2xl p-3">
            <Skeleton className="aspect-video w-full rounded-xl" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="mt-1 h-6 w-20 rounded-md" />
          </div>
        ))}
      </div>
    </section>
  );
}
