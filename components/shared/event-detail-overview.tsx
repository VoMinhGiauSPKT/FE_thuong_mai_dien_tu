'use client';

import {
  ArrowLeft,
  CalendarClock,
  ExternalLink,
  FolderKanban,
  MapPin,
  MessageSquareX,
  Ticket,
} from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { EventLocationMap } from '@/components/maps/event-location-map';
import { EventStatusBadge } from '@/components/shared/event-status-badge';
import { FallbackImage } from '@/components/shared/fallback-image';
import { MarkdownRenderer } from '@/components/shared/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { formatDateTime } from '@/lib/format';
import type { EventItem } from '@/types/event';

interface EventDetailOverviewProps {
  event: EventItem;
  backHref: string;
  backLabel?: string;
  organizerCard?: ReactNode;
  actions?: ReactNode;
}

export function EventDetailOverview({
  event,
  backHref,
  backLabel = 'Quay lại danh sách',
  organizerCard,
  actions,
}: EventDetailOverviewProps) {
  const hasCoordinates =
    event.latitude !== null &&
    event.latitude !== undefined &&
    event.longitude !== null &&
    event.longitude !== undefined;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="space-y-3 border-b border-border pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={backHref}
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground hover:text-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            {backLabel}
          </Link>

          {actions ? (
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-foreground">
                {event.title}
              </h1>
              <Badge variant="secondary" className="font-mono text-xs">
                #{event.id}
              </Badge>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {event.category ? (
                <Badge variant="outline">
                  <FolderKanban className="size-3" />
                  {event.category.name}
                </Badge>
              ) : null}
              <EventStatusBadge status={event.status} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="min-w-0 lg:col-span-2">
          <Tabs defaultValue="overview" className="w-full space-y-4">
            <TabsList
              variant="line"
              className="w-full justify-start border-b border-border"
            >
              <TabsTrigger value="overview">Tổng quan</TabsTrigger>
              <TabsTrigger value="tickets">Hạng vé &amp; Sơ đồ ghế</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6">
              <Card className="p-0">
                <div className="aspect-video w-full overflow-hidden bg-muted/30">
                  <FallbackImage
                    src={event.bannerUrl}
                    alt={event.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              </Card>

              <Card>
                <CardHeader className="border-b">
                  <CardTitle>Mô tả sự kiện</CardTitle>
                </CardHeader>
                <CardContent>
                  <MarkdownRenderer content={event.description} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tickets">
              <Card>
                <CardHeader className="border-b">
                  <CardTitle>Hạng vé &amp; Sơ đồ ghế ngồi</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 py-12 text-center">
                    <Ticket className="size-8 text-muted-foreground/70" />
                    <p className="text-sm font-medium">
                      Tính năng đang phát triển
                    </p>
                    <p className="max-w-md text-xs text-muted-foreground">
                      Hạng vé, giá vé và sơ đồ chỗ ngồi của sự kiện sẽ được bổ
                      sung ở Bước 3.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        <div className="space-y-4">
          {organizerCard}

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Thời gian &amp; Địa điểm</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex items-start gap-2.5">
                <CalendarClock className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Thời gian</p>
                  <p className="font-medium">
                    Bắt đầu: {formatDateTime(event.startTime)}
                  </p>
                  <p className="font-medium">
                    Kết thúc: {formatDateTime(event.endTime)}
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Địa điểm</p>
                  <p className="font-medium">{event.venueName}</p>
                  <p className="text-xs text-muted-foreground">
                    {event.address}
                  </p>
                  <Badge variant="secondary" className="mt-1">
                    {event.city}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Vị trí trên bản đồ</CardTitle>
              {hasCoordinates ? (
                <CardAction>
                  <a
                    href={`https://www.google.com/maps?q=${event.latitude},${event.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Mở Google Maps
                    <ExternalLink className="size-3" />
                  </a>
                </CardAction>
              ) : null}
            </CardHeader>
            <CardContent>
              {hasCoordinates ? (
                <EventLocationMap
                  latitude={event.latitude as number}
                  longitude={event.longitude as number}
                  venueName={event.venueName}
                  address={`${event.address}, ${event.city}`}
                  className="h-56"
                />
              ) : (
                <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 text-xs text-muted-foreground">
                  Sự kiện chưa gắn tọa độ bản đồ
                </div>
              )}
            </CardContent>
          </Card>

          {event.rejectionReason ? (
            <Card className="border-rose-200 bg-rose-50/50">
              <CardHeader className="border-b border-rose-200/70">
                <CardTitle className="flex items-center gap-2 text-rose-800">
                  <MessageSquareX className="size-4" />
                  Lý do từ chối
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-rose-900">
                  {event.rejectionReason}
                </p>
              </CardContent>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
