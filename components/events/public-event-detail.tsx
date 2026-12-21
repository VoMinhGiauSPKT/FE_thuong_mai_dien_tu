'use client';

import {
  ArrowLeft,
  Building2,
  CalendarClock,
  ExternalLink,
  FolderKanban,
  MapPin,
  Ticket,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { EventLocationMap } from '@/components/maps/event-location-map';
import { FallbackImage } from '@/components/shared/fallback-image';
import { MarkdownRenderer } from '@/components/shared/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDateTime } from '@/lib/format';
import { eventsService } from '@/services/events.service';
import type { EventItem } from '@/types/event';

export function PublicEventDetail({ slug }: { slug: string }) {
  const [event, setEvent] = React.useState<EventItem | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const data = await eventsService.getPublicEventBySlug(slug);
        if (!ignore) {
          setEvent(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error ? err.message : 'Không tìm thấy sự kiện',
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadDetail();

    return () => {
      ignore = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-80 w-full rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 rounded-xl lg:col-span-2" />
          <Skeleton className="h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border bg-card p-8">
          <h1 className="text-lg font-semibold">Không tìm thấy sự kiện</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {error || 'Sự kiện không tồn tại hoặc chưa được công bố.'}
          </p>
          <Link
            href="/events"
            className={buttonVariants({
              variant: 'outline',
              size: 'sm',
              className: 'mt-4',
            })}
          >
            <ArrowLeft className="size-4" />
            Quay lại danh sách sự kiện
          </Link>
        </div>
      </div>
    );
  }

  const hasCoordinates =
    event.latitude !== null &&
    event.latitude !== undefined &&
    event.longitude !== null &&
    event.longitude !== undefined;

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6">
      <div>
        <Link
          href="/events"
          className={buttonVariants({ variant: 'ghost', size: 'sm' })}
        >
          <ArrowLeft className="size-4" />
          Danh sách sự kiện
        </Link>
      </div>

      {/* Banner */}
      <div className="overflow-hidden rounded-2xl border border-border bg-muted">
        <FallbackImage
          src={event.bannerUrl}
          alt={event.title}
          className="h-64 w-full object-cover sm:h-96"
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Cột trái: Thông tin & Mô tả */}
        <div className="space-y-6 lg:col-span-2">
          <div className="space-y-3">
            {event.category ? (
              <Link href={`/categories/${event.category.slug}`}>
                <Badge variant="outline" className="hover:bg-accent">
                  <FolderKanban className="size-3" />
                  {event.category.name}
                </Badge>
              </Link>
            ) : null}

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {event.title}
            </h1>

            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              {event.organizer?.organizationName ? (
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="size-4 text-primary" />
                  Đơn vị tổ chức:{' '}
                  <strong className="font-medium text-foreground">
                    {event.organizer.organizationName}
                  </strong>
                </span>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <CalendarClock className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="space-y-0.5 text-sm">
                <p className="text-xs text-muted-foreground">Thời gian</p>
                <p className="font-medium">{formatDateTime(event.startTime)}</p>
                <p className="text-xs text-muted-foreground">
                  đến {formatDateTime(event.endTime)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="space-y-0.5 text-sm">
                <p className="text-xs text-muted-foreground">Địa điểm</p>
                <p className="font-medium">{event.venueName}</p>
                <p className="text-xs text-muted-foreground">
                  {event.address}, {event.city}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-card p-6">
            <h2 className="text-base font-semibold">Giới thiệu sự kiện</h2>
            <MarkdownRenderer content={event.description} />
          </div>

          {/* Placeholder Bước 3 */}
          <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-muted/20 p-6">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Ticket className="size-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Hạng vé & Sơ đồ ghế ngồi (Bước 3)
              </h2>
              <p className="text-xs text-muted-foreground">
                Tính năng chọn hạng vé, sơ đồ ghế và thanh toán đặt vé sẽ được
                tích hợp ở Bước 3.
              </p>
            </div>
          </div>
        </div>

        {/* Cột phải: Bản đồ Leaflet + Google Maps */}
        <div className="space-y-4">
          <div className="space-y-3 rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <MapPin className="size-4 text-primary" />
                Bản đồ địa điểm
              </h2>
              {hasCoordinates ? (
                <a
                  href={`https://www.google.com/maps?q=${event.latitude},${event.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                  Chỉ đường bằng Google Maps
                  <ExternalLink className="size-3" />
                </a>
              ) : null}
            </div>

            {hasCoordinates ? (
              <EventLocationMap
                latitude={event.latitude as number}
                longitude={event.longitude as number}
                venueName={event.venueName}
                address={`${event.address}, ${event.city}`}
              />
            ) : (
              <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center text-xs text-muted-foreground">
                Sự kiện chưa cập nhật tọa độ trên bản đồ.
              </div>
            )}

            <div className="space-y-0.5 border-t border-border pt-3 text-xs">
              <p className="font-medium text-foreground">{event.venueName}</p>
              <p className="text-muted-foreground">
                {event.address}, {event.city}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
