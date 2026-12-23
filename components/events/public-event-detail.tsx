'use client';

import {
  ArrowLeft,
  Building2,
  FolderKanban,
  Ticket,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { toast } from 'sonner';
import { PublicTicketSelector } from '@/components/events/public-ticket-selector';
import { EventScheduleLocationCards } from '@/components/shared/event-schedule-location-cards';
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
import { eventsService } from '@/services/events.service';
import { ticketsService } from '@/services/tickets.service';
import type { EventItem } from '@/types/event';
import type { EventTicketsResponse } from '@/types/ticket';

export function PublicEventDetail({ slug }: { slug: string }) {
  const [activeTab, setActiveTab] = React.useState<'description' | 'tickets'>(
    'description',
  );
  const [event, setEvent] = React.useState<EventItem | null>(null);
  const [ticketsData, setTicketsData] = React.useState<EventTicketsResponse>({
    seatMapUrl: null,
    ticketTiers: [],
  });
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let ignore = false;

    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const [eventRes, ticketsRes] = await Promise.allSettled([
          eventsService.getPublicEventBySlug(slug),
          ticketsService.getPublicEventTickets(slug),
        ]);

        if (ignore) return;

        if (eventRes.status === 'rejected') {
          throw eventRes.reason;
        }

        setEvent(eventRes.value);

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
  }, [slug]);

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

  const isCompleted = event.status === 'COMPLETED';

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8 sm:px-6">
      <div className="space-y-3">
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

          {activeTab !== 'tickets' && !isCompleted ? (
            <Button
              type="button"
              size="sm"
              onClick={() => setActiveTab('tickets')}
            >
              <Ticket className="size-4" />
              Đặt vé ngay
            </Button>
          ) : null}
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {event.category ? (
              <Link href={`/categories/${event.category.slug}`}>
                <Badge variant="outline" className="hover:bg-accent">
                  <FolderKanban className="size-3" />
                  {event.category.name}
                </Badge>
              </Link>
            ) : null}
            {isCompleted ? (
              <Badge variant="secondary">Sự kiện đã kết thúc</Badge>
            ) : null}
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            {event.title}
          </h1>

          {event.organizer?.organizationName ? (
            <p className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
              <Building2 className="size-4 text-primary" />
              Đơn vị tổ chức:{' '}
              <strong className="font-medium text-foreground">
                {event.organizer.organizationName}
              </strong>
            </p>
          ) : null}
        </div>
      </div>

      {/* Banner sự kiện */}
      <Card className="p-0">
        <div className="h-64 w-full overflow-hidden bg-muted/30 sm:h-80 lg:h-96">
          <FallbackImage
            src={event.bannerUrl}
            alt={event.title}
            className="h-full w-full object-cover"
          />
        </div>
      </Card>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === 'description' || value === 'tickets') {
            setActiveTab(value);
          }
        }}
        className="w-full space-y-6"
      >
        <TabsList
          variant="line"
          className="w-full justify-start border-b border-border"
        >
          <TabsTrigger value="description">Mô tả</TabsTrigger>
          <TabsTrigger value="tickets">Đặt vé</TabsTrigger>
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

            {/* Cột phải: Thời gian, Địa điểm & Bản đồ */}
            <div className="space-y-4">
              <EventScheduleLocationCards
                event={event}
                mapCardTitle="Bản đồ địa điểm"
                mapLinkLabel="Chỉ đường"
                emptyMapText="Sự kiện chưa cập nhật tọa độ trên bản đồ."
              />

              {!isCompleted ? (
                <Button
                  type="button"
                  onClick={() => setActiveTab('tickets')}
                  className="w-full"
                >
                  <Ticket className="size-4" />
                  Chọn vùng vé &amp; Đặt vé
                </Button>
              ) : null}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="tickets">
          <PublicTicketSelector
            key={event.id}
            eventId={event.id}
            seatMapUrl={ticketsData.seatMapUrl}
            ticketTiers={ticketsData.ticketTiers}
            isCompleted={isCompleted}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}
