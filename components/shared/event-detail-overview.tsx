'use client';

import {
  ArrowLeft,
  FolderKanban,
  MessageSquareX,
  Ticket,
} from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { EventScheduleLocationCards } from '@/components/shared/event-schedule-location-cards';
import { EventStatusBadge } from '@/components/shared/event-status-badge';
import { FallbackImage } from '@/components/shared/fallback-image';
import { MarkdownRenderer } from '@/components/shared/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { EventItem } from '@/types/event';

interface EventDetailOverviewProps {
  event: EventItem;
  backHref: string;
  backLabel?: string;
  organizerCard?: ReactNode;
  actions?: ReactNode;
  ticketsContent?: ReactNode;
  ordersContent?: ReactNode;
  trackingContent?: ReactNode;
}

export function EventDetailOverview({
  event,
  backHref,
  backLabel = 'Quay lại danh sách',
  organizerCard,
  actions,
  ticketsContent,
  ordersContent,
  trackingContent,
}: EventDetailOverviewProps) {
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

      <Tabs
        defaultValue={trackingContent ? 'tracking' : 'overview'}
        className="w-full space-y-6"
      >
        <TabsList>
          {trackingContent ? (
            <TabsTrigger value="tracking">Event Tracking</TabsTrigger>
          ) : null}
          <TabsTrigger value="overview">Tổng quan</TabsTrigger>
          <TabsTrigger value="tickets">Vùng vé &amp; Sơ đồ</TabsTrigger>
          {ordersContent ? (
            <TabsTrigger value="orders">Đơn hàng</TabsTrigger>
          ) : null}
        </TabsList>

        {trackingContent ? (
          <TabsContent value="tracking">{trackingContent}</TabsContent>
        ) : null}

        <TabsContent value="overview">
          <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
            <div className="min-w-0 space-y-6 lg:col-span-2">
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
            </div>

            <div className="space-y-4">
              {organizerCard}

              <EventScheduleLocationCards
                event={event}
                supportHotline={event.hotline}
              />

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
        </TabsContent>

        <TabsContent value="tickets">
          {ticketsContent ?? (
            <Card>
              <CardHeader className="border-b">
                <CardTitle>Vùng vé &amp; Sơ đồ</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 py-12 text-center">
                  <Ticket className="size-8 text-muted-foreground/70" />
                  <p className="text-sm font-medium">
                    Tính năng đang phát triển
                  </p>
                  <p className="max-w-md text-xs text-muted-foreground">
                    Vùng vé và sơ đồ vị trí của sự kiện đang được cập nhật.
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {ordersContent ? (
          <TabsContent value="orders">{ordersContent}</TabsContent>
        ) : null}
      </Tabs>
    </div>
  );
}
