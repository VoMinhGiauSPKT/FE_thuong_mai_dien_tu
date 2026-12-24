'use client';

import { cn } from 'cn';
import { differenceInCalendarDays, format } from 'date-fns';
import { ArrowRight, Building2, CalendarDays, MapPin } from 'lucide-react';
import Link from 'next/link';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Badge } from '@/components/ui/badge';
import { getCategoryVisual } from '@/lib/category-theme';
import type { EventItem } from '@/types/event';

interface EventCardProps {
  event: EventItem;
  appearance?: 'light' | 'dark';
}

function formatEventSchedule(value?: string | null): string {
  if (!value) return 'Chưa cập nhật';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Chưa cập nhật';
  return format(date, 'HH:mm; dd/MM/yyyy');
}

function getScheduleStatusBadge(
  startTime: string,
  endTime: string,
): { label: string; className: string } | null {
  const now = new Date();
  const start = new Date(startTime);
  const end = new Date(endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return null;
  }

  if (end < now) {
    return {
      label: 'Đã kết thúc',
      className: 'border-slate-200 bg-[#F1F5F9]/95 text-[#475569]',
    };
  }

  if (start <= now && end >= now) {
    return {
      label: 'Đang diễn ra',
      className: 'border-emerald-200 bg-[#ECFDF5]/95 text-[#047857]',
    };
  }

  const daysUntil = differenceInCalendarDays(start, now);
  if (daysUntil >= 0 && daysUntil <= 3) {
    return {
      label: daysUntil === 0 ? 'Hôm nay' : 'Sắp diễn ra',
      className: 'border-orange-200 bg-[#FFF7ED]/95 text-[#C2410C]',
    };
  }

  return null;
}

export function EventCard({ event, appearance = 'light' }: EventCardProps) {
  const isDark = appearance === 'dark';
  const categoryVisual = event.category
    ? getCategoryVisual(
        event.category.slug,
        event.category.name,
        event.category.id,
      )
    : null;
  const scheduleBadge = getScheduleStatusBadge(event.startTime, event.endTime);

  return (
    <Link
      href={`/events/${event.slug}`}
      className={cn(
        'group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5',
        isDark
          ? 'border-white/12 bg-white/6 hover:border-orange-400/40 hover:bg-white/10'
          : 'border-border bg-card hover:border-primary/35 hover:shadow-md',
      )}
    >
      <div
        className={cn(
          'relative aspect-video w-full overflow-hidden',
          isDark ? 'bg-slate-900/60' : 'bg-muted',
        )}
      >
        <FallbackImage
          src={event.bannerUrl}
          alt={event.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {event.category && categoryVisual ? (
          <Badge
            variant="outline"
            className={cn(
              'absolute top-2.5 left-2.5 max-w-[60%] truncate border px-2 py-0.5 text-[11px] font-medium backdrop-blur-xs',
              categoryVisual.badgeClass,
            )}
          >
            {event.category.name}
          </Badge>
        ) : null}

        {scheduleBadge ? (
          <Badge
            variant="outline"
            className={cn(
              'absolute top-2.5 right-2.5 border px-2 py-0.5 text-[11px] font-medium backdrop-blur-xs',
              scheduleBadge.className,
            )}
          >
            {scheduleBadge.label}
          </Badge>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-4">
        <div className="min-w-0 space-y-2">
          <p
            className={cn(
              'flex items-center gap-1.5 text-xs font-medium',
              isDark ? 'text-slate-300' : 'text-muted-foreground',
            )}
          >
            <MapPin
              className={cn(
                'size-3.5 shrink-0',
                isDark ? 'text-orange-300' : 'text-primary',
              )}
            />
            <span className="truncate">
              {event.venueName} • {event.city}
            </span>
          </p>

          <h3
            className={cn(
              'line-clamp-2 min-h-[2.625rem] text-[15px] leading-snug font-semibold tracking-tight transition-colors sm:text-base',
              isDark
                ? 'text-white group-hover:text-orange-300'
                : 'text-foreground group-hover:text-primary',
            )}
          >
            {event.title}
          </h3>

          <p
            className={cn(
              'flex items-center gap-1.5 text-xs',
              isDark ? 'text-slate-300/90' : 'text-body',
            )}
          >
            <CalendarDays
              className={cn(
                'size-3.5 shrink-0',
                isDark ? 'text-orange-300' : 'text-muted-foreground',
              )}
            />
            <span className="truncate">
              {formatEventSchedule(event.startTime)}
            </span>
          </p>
        </div>

        <div
          className={cn(
            'flex items-center justify-between gap-2 border-t pt-2.5 text-xs',
            isDark ? 'border-white/10' : 'border-border',
          )}
        >
          <span
            className={cn(
              'flex min-w-0 items-center gap-1.5',
              isDark ? 'text-slate-300/80' : 'text-muted-foreground',
            )}
          >
            <Building2 className="size-3.5 shrink-0" />
            <span className="truncate">
              {event.organizer?.organizationName || 'DGT Events Partner'}
            </span>
          </span>

          <span
            className={cn(
              'inline-flex shrink-0 items-center gap-1 font-semibold transition-transform group-hover:translate-x-0.5',
              isDark ? 'text-orange-300' : 'text-cta',
            )}
          >
            Đặt vé
            <ArrowRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

