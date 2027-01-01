'use client';

import { ArrowLeft, Calendar, MapPin, Ticket } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { PublicTicketSelector } from '@/components/events/public-ticket-selector';
import { EventScheduleLocationCards } from '@/components/shared/event-schedule-location-cards';
import { FadeInUp } from '@/components/shared/fade-in-up';
import { FallbackImage } from '@/components/shared/fallback-image';
import { MarkdownRenderer } from '@/components/shared/markdown-renderer';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getEventSaleStatus } from '@/lib/event-sale';
import { formatDateTime } from '@/lib/format';
import { analyticsService } from '@/services/analytics.service';
import { eventsService } from '@/services/events.service';
import { ticketsService } from '@/services/tickets.service';
import type { EventItem } from '@/types/event';
import type { EventTicketsResponse } from '@/types/ticket';

interface PublicEventDetailProps {
  slug: string;
  initialEvent?: EventItem | null;
  initialTickets?: EventTicketsResponse | null;
}

export function PublicEventDetail({
  slug,
  initialEvent = null,
  initialTickets = null,
}: PublicEventDetailProps) {
  const [activeTab, setActiveTab] = React.useState<'description' | 'tickets'>(
    'description',
  );
  const [event, setEvent] = React.useState<EventItem | null>(initialEvent);
  const [ticketsData, setTicketsData] = React.useState<EventTicketsResponse>(
    initialTickets ?? {
      seatMapUrl: initialEvent?.seatMapUrl ?? null,
      ticketTiers: [],
    },
  );
  const [loading, setLoading] = React.useState(!initialEvent);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    // Đã có dữ liệu đầy đủ từ Server Component -> bỏ qua fetch lặp lần đầu
    if (initialEvent && initialTickets) return;

    let ignore = false;

    async function loadDetail() {
      try {
        const [eventRes, ticketsRes] = await Promise.allSettled([
          initialEvent
            ? Promise.resolve(initialEvent)
            : eventsService.getPublicEventBySlug(slug),
          ticketsService.getPublicEventTickets(slug),
        ]);

        if (ignore) return;

        if (eventRes.status === 'rejected') {
          throw eventRes.reason;
        }

        setEvent(eventRes.value);
        setError(null);

        if (ticketsRes.status === 'fulfilled') {
          setTicketsData(ticketsRes.value);
        } else {
          setTicketsData({
            seatMapUrl: eventRes.value.seatMapUrl ?? null,
            ticketTiers: [],
          });
          toast.error(
            ticketsRes.reason instanceof Error
              ? ticketsRes.reason.message
              : 'Không thể tải danh sách vùng vé của sự kiện',
          );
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
  }, [slug, initialEvent, initialTickets]);

  // Khi người dùng mở tab Đặt vé, làm mới nhẹ tồn kho vé thực tế ở nền
  React.useEffect(() => {
    if (activeTab !== 'tickets' || !event) return;
    let ignore = false;
    void ticketsService
      .getPublicEventTickets(slug)
      .then((fresh) => {
        if (!ignore) setTicketsData(fresh);
      })
      .catch(() => undefined);
    return () => {
      ignore = true;
    };
  }, [activeTab, slug, event]);

  if (loading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <Skeleton className="h-8 w-40 rounded-lg" />
        <Skeleton className="h-72 w-full rounded-2xl lg:h-96" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-64 w-full rounded-xl lg:col-span-2" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <FadeInUp className="mx-auto max-w-xl px-4 py-16 text-center">
        <Card>
          <CardContent className="py-8">
            <h1 className="text-lg font-semibold">Không tìm thấy sự kiện</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {error || 'Sự kiện không tồn tại hoặc chưa mở bán.'}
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
              Quay lại danh sách
            </Link>
          </CardContent>
        </Card>
      </FadeInUp>
    );
  }

  const saleStatus = getEventSaleStatus(event);
  const isSalesClosed = saleStatus === 'ENDED';
  const locationLine = [event.venueName, event.city]
    .map((part) => part?.trim())
    .filter(Boolean)
    .join(', ');

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <FadeInUp>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-4" />
            Danh sách sự kiện
          </Link>
          {event.category ? (
            <>
              <span className="text-border">/</span>
              <Link
                href={`/categories/${event.category.slug}`}
                className="transition-colors hover:text-primary"
              >
                {event.category.name}
              </Link>
            </>
          ) : null}
        </div>
      </FadeInUp>

      {/* Hero sự kiện: Ảnh 16:9 ở trên + Thông tin tổng quan bên dưới */}
      <FadeInUp delayMs={40}>
        <Card className="overflow-hidden rounded-2xl border-border/80 p-0 shadow-xs">
          <div className="aspect-video w-full overflow-hidden bg-muted/30">
            <FallbackImage
              src={event.bannerUrl}
              alt={event.title}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="space-y-4 p-5 sm:p-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {event.category ? (
                  <Link href={`/categories/${event.category.slug}`}>
                    <Badge
                      variant="secondary"
                      className="bg-primary/10 text-primary hover:bg-primary/15"
                    >
                      {event.category.name}
                    </Badge>
                  </Link>
                ) : null}
                {saleStatus === 'ONGOING' ? (
                  <Badge
                    variant="outline"
                    className="border-amber-200 bg-amber-50 text-amber-700"
                  >
                    Đang diễn ra
                  </Badge>
                ) : saleStatus === 'ENDED' ? (
                  <Badge variant="outline">Đã kết thúc</Badge>
                ) : null}
              </div>

              <h1 className="text-2xl font-bold leading-snug tracking-tight text-foreground sm:text-3xl">
                {event.title}
              </h1>

              {event.organizer?.organizationName ? (
                <p className="text-sm text-muted-foreground">
                  Tổ chức bởi{' '}
                  <span className="font-medium text-foreground">
                    {event.organizer.organizationName}
                  </span>
                </p>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border/70 pt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Calendar className="size-4 shrink-0 text-primary" />
                <span className="font-medium text-foreground">
                  {formatDateTime(event.startTime)}
                </span>
              </div>

              {locationLine ? (
                <div className="flex items-center gap-2">
                  <MapPin className="size-4 shrink-0 text-primary" />
                  <span>{locationLine}</span>
                </div>
              ) : null}
            </div>
          </div>
        </Card>
      </FadeInUp>

      <FadeInUp delayMs={100}>
        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            if (value === 'description' || value === 'tickets') {
              setActiveTab(value);
            }
          }}
          className="w-full space-y-6"
        >
          <TabsList>
            <TabsTrigger value="description">Mô tả</TabsTrigger>
            <TabsTrigger value="tickets">
              {isSalesClosed ? 'Thông tin vé' : 'Đặt vé'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="description">
            <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
              {/* Cột trái: Giới thiệu sự kiện */}
              <div className="min-w-0 lg:col-span-2">
                <Card>
                  <CardHeader className="border-b">
                    <CardTitle>Giới thiệu sự kiện</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <MarkdownRenderer content={event.description} />
                  </CardContent>
                </Card>
              </div>

              {/* Cột phải: Thời gian, Địa điểm, Hotline & Bản đồ */}
              <div className="space-y-4">
                <EventScheduleLocationCards
                  eventId={event.id}
                  event={event}
                  supportHotline={event.supportHotline}
                  mapCardTitle="Bản đồ địa điểm"
                  mapLinkLabel="Chỉ đường"
                  emptyMapText="Chưa có tọa độ bản đồ."
                />

                {!isSalesClosed ? (
                  <Button
                    type="button"
                    size="lg"
                    onClick={() => {
                      analyticsService.trackEvent({
                        eventName: 'CLICK_CTA',
                        eventId: event.id,
                        eventSlug: event.slug,
                        elementKey: 'select_ticket_cta',
                      });
                      setActiveTab('tickets');
                    }}
                    className="h-12 w-full gap-2 text-base font-semibold shadow-sm"
                  >
                    <Ticket className="size-5" />
                    Chọn vùng vé &amp; Đặt vé
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    variant="secondary"
                    disabled
                    className="h-12 w-full text-sm font-medium"
                  >
                    Sự kiện đã kết thúc
                  </Button>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="tickets">
            <PublicTicketSelector
              key={event.id}
              eventId={event.id}
              seatMapUrl={ticketsData.seatMapUrl}
              ticketTiers={ticketsData.ticketTiers}
              saleStatus={saleStatus}
            />
          </TabsContent>
        </Tabs>
      </FadeInUp>
    </div>
  );
}
