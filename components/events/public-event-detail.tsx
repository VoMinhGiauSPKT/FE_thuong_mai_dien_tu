'use client';

import { ArrowLeft, Ticket } from 'lucide-react';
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
        <Skeleton className="h-14 w-full rounded-xl" />
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <Skeleton className="aspect-video w-full rounded-xl" />
            <Skeleton className="h-56 w-full rounded-xl" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-44 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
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

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <FadeInUp className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/events"
            className={buttonVariants({
              variant: 'ghost',
              size: 'sm',
              className: '-ml-2.5 text-muted-foreground hover:text-foreground',
            })}
          >
            <ArrowLeft className="size-4" />
            Danh sách sự kiện
          </Link>

          {activeTab !== 'tickets' && !isSalesClosed ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setActiveTab('tickets')}
            >
              Đặt vé ngay
            </Button>
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {event.category ? (
              <Link href={`/categories/${event.category.slug}`}>
                <Badge variant="secondary">{event.category.name}</Badge>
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

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {event.title}
          </h1>

          {event.organizer?.organizationName ? (
            <p className="text-sm text-muted-foreground">
              Tổ chức bởi{' '}
              <strong className="font-medium text-foreground">
                {event.organizer.organizationName}
              </strong>
            </p>
          ) : null}
        </div>
      </FadeInUp>

      {/* Banner sự kiện */}
      <FadeInUp delayMs={60}>
        <Card className="overflow-hidden p-0">
          <div className="h-64 w-full overflow-hidden bg-muted/30 sm:h-80 lg:h-96">
            <FallbackImage
              src={event.bannerUrl}
              alt={event.title}
              className="h-full w-full object-cover"
            />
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
                    onClick={() => setActiveTab('tickets')}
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
