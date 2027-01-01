'use client';

import { CalendarClock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { EventLocationMap } from '@/components/maps/event-location-map';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { formatDateTime, toTelHref } from '@/lib/format';
import { analyticsService } from '@/services/analytics.service';
import type { EventItem } from '@/types/event';

interface EventScheduleLocationCardsProps {
  eventId?: number;
  event: Pick<
    EventItem,
    | 'startTime'
    | 'endTime'
    | 'venueName'
    | 'address'
    | 'city'
    | 'latitude'
    | 'longitude'
  >;
  supportHotline?: string | null;
  mapCardTitle?: string;
  mapLinkLabel?: string;
  emptyMapText?: string;
}

export function EventScheduleLocationCards({
  eventId,
  event,
  supportHotline,
  mapCardTitle = 'Vị trí trên bản đồ',
  mapLinkLabel = 'Mở Google Maps',
  emptyMapText = 'Sự kiện chưa gắn tọa độ bản đồ',
}: EventScheduleLocationCardsProps) {
  const supportHotlineHref = toTelHref(supportHotline);
  const hasCoordinates =
    event.latitude !== null &&
    event.latitude !== undefined &&
    event.longitude !== null &&
    event.longitude !== undefined;

  return (
    <>
      <Card>
        <CardHeader className="border-b">
          <CardTitle>Thời gian &amp; Địa điểm</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-start gap-2.5">
            <CalendarClock className="mt-0.5 size-4 shrink-0 text-primary" />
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
            <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Địa điểm</p>
              <p className="font-medium">{event.venueName}</p>
              <p className="text-xs text-muted-foreground">{event.address}</p>
              <Badge variant="secondary" className="mt-1">
                {event.city}
              </Badge>
            </div>
          </div>

          {supportHotline && supportHotlineHref ? (
            <>
              <Separator />

              <div className="flex flex-wrap items-center gap-2">
                <Phone className="size-4 shrink-0 text-primary" />
                <span className="text-xs text-muted-foreground">
                  Hotline hỗ trợ:
                </span>
                <a
                  href={supportHotlineHref}
                  onClick={() => {
                    if (eventId) {
                      analyticsService.trackEvent({
                        eventName: 'CLICK_CTA',
                        eventId,
                        elementKey: 'hotline_btn',
                      });
                    }
                  }}
                  className="font-semibold text-primary hover:underline"
                >
                  {supportHotline}
                </a>
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>{mapCardTitle}</CardTitle>
          {hasCoordinates ? (
            <CardAction>
              <a
                href={`https://www.google.com/maps?q=${event.latitude},${event.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  if (eventId) {
                    analyticsService.trackEvent({
                      eventName: 'CLICK_CTA',
                      eventId,
                      elementKey: 'map_btn',
                    });
                  }
                }}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
              >
                {mapLinkLabel}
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
            <div className="flex h-28 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center text-xs text-muted-foreground">
              {emptyMapText}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
