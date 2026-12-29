'use client';

import {
  CalendarClock,
  Loader2,
  LocateFixed,
  MapPin,
  MessageSquareX,
  Send,
} from 'lucide-react';
import { EventLocationPicker } from '@/components/maps/event-location-picker';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import type { EventStatus } from '@/types/event';

export function EventScheduleLocationCard({
  initialStatus,
  rejectionReason,
  startTime,
  endTime,
  venueName,
  city,
  address,
  latitude,
  longitude,
  geocoding,
  submitting,
  disabled,
  submitLabel,
  onStartTimeChange,
  onEndTimeChange,
  onVenueNameChange,
  onCityChange,
  onAddressChange,
  onCoordinatesChange,
  onGeocode,
  onSubmit,
}: {
  initialStatus?: EventStatus;
  rejectionReason?: string | null;
  startTime: string;
  endTime: string;
  venueName: string;
  city: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  geocoding: boolean;
  submitting: boolean;
  disabled: boolean;
  submitLabel: string;
  onStartTimeChange: (value: string) => void;
  onEndTimeChange: (value: string) => void;
  onVenueNameChange: (value: string) => void;
  onCityChange: (value: string) => void;
  onAddressChange: (value: string) => void;
  onCoordinatesChange: (lat: number | null, lng: number | null) => void;
  onGeocode: () => void;
  onSubmit: () => void;
}) {
  return (
    <div className="space-y-4">
      {initialStatus === 'REJECTED' && rejectionReason ? (
        <Card className="border-rose-200 bg-rose-50/50">
          <CardHeader className="border-b border-rose-200/70">
            <CardTitle className="flex items-center gap-2 text-rose-800">
              <MessageSquareX className="size-4" />
              Lý do từ chối lần trước
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-rose-900">
              {rejectionReason}
            </p>
          </CardContent>
        </Card>
      ) : null}

      <Card>
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2">
            <CalendarClock className="size-4 text-primary" />
            Thời gian tổ chức
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="event-start-time">
              Thời gian bắt đầu <span className="text-destructive">*</span>
            </Label>
            <Input
              id="event-start-time"
              type="datetime-local"
              value={startTime}
              onChange={(e) => onStartTimeChange(e.target.value)}
              disabled={disabled}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="event-end-time">
              Thời gian kết thúc <span className="text-destructive">*</span>
            </Label>
            <Input
              id="event-end-time"
              type="datetime-local"
              value={endTime}
              onChange={(e) => onEndTimeChange(e.target.value)}
              disabled={disabled}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2">
            <MapPin className="size-4 text-primary" />
            Địa điểm &amp; Bản đồ
          </CardTitle>
          <CardAction>
            <Button
              type="button"
              variant="outline"
              size="xs"
              disabled={geocoding || disabled}
              onClick={onGeocode}
            >
              {geocoding ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <LocateFixed className="size-3.5" />
              )}
              Tìm tọa độ
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="event-venue">
              Tên địa điểm <span className="text-destructive">*</span>
            </Label>
            <Input
              id="event-venue"
              value={venueName}
              onChange={(e) => onVenueNameChange(e.target.value)}
              placeholder="VD: Nhà hát Hòa Bình"
              maxLength={255}
              disabled={disabled}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="event-city">
              Thành phố <span className="text-destructive">*</span>
            </Label>
            <Input
              id="event-city"
              value={city}
              onChange={(e) => onCityChange(e.target.value)}
              placeholder="VD: Hồ Chí Minh"
              maxLength={100}
              disabled={disabled}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="event-address">
              Địa chỉ chi tiết <span className="text-destructive">*</span>
            </Label>
            <Input
              id="event-address"
              value={address}
              onChange={(e) => onAddressChange(e.target.value)}
              placeholder="VD: 240 Đường 3/2, Phường 12, Quận 10"
              disabled={disabled}
            />
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">
                Click bản đồ hoặc kéo marker để ghim
              </span>
              {latitude !== null && longitude !== null ? (
                <div className="flex items-center gap-2">
                  <span className="font-medium text-emerald-600">Đã ghim</span>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onCoordinatesChange(null, null)}
                    className="text-muted-foreground underline hover:text-foreground"
                  >
                    Xóa ghim
                  </button>
                </div>
              ) : null}
            </div>

            <EventLocationPicker
              latitude={latitude}
              longitude={longitude}
              className="h-56"
              onChange={onCoordinatesChange}
            />
          </div>
        </CardContent>
      </Card>

      <Button
        type="button"
        disabled={disabled}
        onClick={onSubmit}
        className="w-full"
      >
        {submitting ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Send className="size-4" />
        )}
        {submitLabel}
      </Button>
    </div>
  );
}
