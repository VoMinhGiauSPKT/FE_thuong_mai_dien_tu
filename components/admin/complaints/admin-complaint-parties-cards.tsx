'use client';

import {
  Building2,
  CalendarClock,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { ComplaintTierBadges } from '@/components/shared/complaint-shared';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EVENT_STATUS_DISPLAY } from '@/lib/constants';
import { formatDateTime } from '@/lib/format';
import type { AdminComplaint } from '@/types/complaint';

export function AdminComplaintPartiesCards({
  complaint,
}: {
  complaint: AdminComplaint;
}) {
  const event = complaint.event;
  const organizer = event?.organizer;
  const complainer = complaint.complainer;
  const eventStatusDisplay = event
    ? EVENT_STATUS_DISPLAY[event.status]
    : undefined;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader className="border-b border-border/60 pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <Building2 className="size-4 text-primary" />
            Bên Nhà tổ chức &amp; Sự kiện
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3.5 pt-4 text-xs">
          <div className="space-y-1.5">
            <p className="font-medium text-muted-foreground">
              Nhà tổ chức (BTC)
            </p>
            <p className="text-sm font-semibold text-foreground">
              {organizer?.organizationName ||
                organizer?.fullName ||
                'Nhà tổ chức'}
            </p>
            {organizer?.fullName ? (
              <p className="flex items-center gap-1.5 text-muted-foreground">
                <User className="size-3.5 shrink-0" />
                <span>Đại diện: {organizer.fullName}</span>
              </p>
            ) : null}
            {organizer?.email ? (
              <p className="flex items-center gap-1.5 text-muted-foreground">
                <Mail className="size-3.5 shrink-0" />
                <span className="break-all">{organizer.email}</span>
              </p>
            ) : null}
            {organizer?.phone ? (
              <p className="flex items-center gap-1.5 text-muted-foreground">
                <Phone className="size-3.5 shrink-0" />
                <span>{organizer.phone}</span>
              </p>
            ) : null}
          </div>

          {event ? (
            <div className="space-y-2 border-t border-border/60 pt-3">
              <p className="font-medium text-muted-foreground">Sự kiện</p>
              <div className="flex items-start gap-2.5">
                <div className="size-12 shrink-0 overflow-hidden rounded-md border border-border bg-muted/30">
                  <FallbackImage
                    src={event.bannerUrl}
                    alt={event.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="line-clamp-2 font-semibold text-foreground">
                    {event.title}
                  </p>
                  {eventStatusDisplay ? (
                    <Badge
                      variant="outline"
                      className={eventStatusDisplay.className}
                    >
                      {eventStatusDisplay.label}
                    </Badge>
                  ) : null}
                </div>
              </div>

              <div className="space-y-1 text-muted-foreground">
                <p className="flex items-center gap-1.5">
                  <CalendarClock className="size-3.5 shrink-0 text-primary" />
                  <span>{formatDateTime(event.startTime)}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="size-3.5 shrink-0 text-primary" />
                  <span>
                    {event.venueName}, {event.city}
                  </span>
                </p>
              </div>
            </div>
          ) : null}

          {organizer || event ? (
            <div className="flex flex-wrap gap-2 border-t border-border/60 pt-3">
              {organizer ? (
                <Link
                  href={`/admin/organizers/${organizer.id}?returnTo=${encodeURIComponent(`/admin/complaints/${complaint.id}`)}`}
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'xs',
                  })}
                >
                  Hồ sơ BTC
                  <ExternalLink className="size-3" />
                </Link>
              ) : null}
              {event ? (
                <Link
                  href={`/admin/events/${event.id}`}
                  className={buttonVariants({
                    variant: 'outline',
                    size: 'xs',
                  })}
                >
                  Chi tiết sự kiện
                  <ExternalLink className="size-3" />
                </Link>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-border/60 pb-3">
          <CardTitle className="flex items-center gap-2 text-sm font-semibold">
            <User className="size-4 text-primary" />
            Người gửi khiếu nại
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 pt-4 text-xs">
          <div className="space-y-1.5">
            <p className="text-sm font-semibold text-foreground">
              {complainer?.fullName ?? 'Người tham dự'}
            </p>
            {complainer?.email ? (
              <p className="flex items-center gap-1.5 text-muted-foreground">
                <Mail className="size-3.5 shrink-0" />
                <span className="break-all">{complainer.email}</span>
              </p>
            ) : null}
            {complainer?.phone ? (
              <p className="flex items-center gap-1.5 text-muted-foreground">
                <Phone className="size-3.5 shrink-0" />
                <span>{complainer.phone}</span>
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5 border-t border-border/60 pt-3">
            <p className="font-medium text-muted-foreground">
              Hạng vé đã check-in khiếu nại
            </p>
            <ComplaintTierBadges attendedTiers={complaint.attendedTiers} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
