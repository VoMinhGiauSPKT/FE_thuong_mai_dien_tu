'use client';

import { ArrowLeft, CalendarIcon, ChevronsUpDown, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { FallbackImage } from '@/components/shared/fallback-image';
import { Button, buttonVariants } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { BANNER_DURATION_DAYS } from '@/lib/constants';
import { formatDateKey, parseDateKey } from '@/lib/dashboard-date';
import { formatCurrencyVnd, formatDate } from '@/lib/format';
import { bannersService } from '@/services/banners.service';
import { eventsService } from '@/services/events.service';
import type { BannerSlotItem } from '@/types/banner';
import type { EventItem } from '@/types/event';

function getTodayKey(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return formatDateKey(d);
}

function addDaysKey(dateKey: string, days: number): Date {
  const d = parseDateKey(dateKey) ?? new Date();
  d.setDate(d.getDate() + days);
  return d;
}

export function CreateBannerBookingClient() {
  const router = useRouter();
  const [slots, setSlots] = React.useState<BannerSlotItem[]>([]);
  const [events, setEvents] = React.useState<EventItem[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [submitting, setSubmitting] = React.useState(false);

  const [eventId, setEventId] = React.useState<string>('');
  const [slotNumber, setSlotNumber] = React.useState<number>(1);
  const [startDate, setStartDate] = React.useState<string>(getTodayKey);
  const [eventPickerOpen, setEventPickerOpen] = React.useState(false);
  const [calendarOpen, setCalendarOpen] = React.useState(false);

  React.useEffect(() => {
    let ignore = false;

    async function loadData() {
      try {
        const [slotsRes, eventsRes] = await Promise.all([
          bannersService.getSlots(),
          eventsService.getOrganizerEvents({
            status: 'PUBLISHED',
            page: 1,
            perPage: 100,
          }),
        ]);
        if (ignore) return;
        const now = Date.now();
        const eligible = eventsRes.data.filter(
          (ev) => new Date(ev.endTime).getTime() > now,
        );
        setSlots(slotsRes);
        setEvents(eligible);
        if (eligible.length > 0) {
          setEventId(String(eligible[0].id));
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách vị trí banner',
        );
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    void loadData();
    return () => {
      ignore = true;
    };
  }, []);

  const selectedSlot = slots.find((s) => s.slotNumber === slotNumber) ?? null;
  const selectedEvent =
    events.find((ev) => String(ev.id) === eventId) ?? null;

  const selectedStartObj = React.useMemo(
    () => parseDateKey(startDate) ?? new Date(),
    [startDate],
  );

  const computedEndDate = React.useMemo(() => {
    const rawEnd = addDaysKey(startDate, BANNER_DURATION_DAYS);
    if (!selectedEvent) return rawEnd;
    const eventEnd = new Date(selectedEvent.endTime);
    return eventEnd.getTime() < rawEnd.getTime() ? eventEnd : rawEnd;
  }, [startDate, selectedEvent]);

  const isSlotOverlapping = React.useCallback(
    (slot: BannerSlotItem) => {
      const startMs = selectedStartObj.getTime();
      const endMs = computedEndDate.getTime();
      return slot.occupiedRanges.some((r) => {
        const rs = new Date(r.startAt).getTime();
        const re = new Date(r.endAt).getTime();
        return rs < endMs && re > startMs;
      });
    },
    [selectedStartObj, computedEndDate],
  );

  const hasOverlap = selectedSlot ? isSlotOverlapping(selectedSlot) : false;

  const findNextAvailableDate = React.useCallback(
    (slot: BannerSlotItem): Date | null => {
      if (!selectedEvent) return null;
      const eventEndMs = new Date(selectedEvent.endTime).getTime();
      const sorted = [...slot.occupiedRanges].sort(
        (a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime(),
      );

      let candidate = new Date(selectedStartObj);
      candidate.setHours(0, 0, 0, 0);

      for (const range of sorted) {
        const rs = new Date(range.startAt).getTime();
        const re = new Date(range.endAt).getTime();
        const candStartMs = candidate.getTime();
        const candEndMs = Math.min(
          candStartMs + BANNER_DURATION_DAYS * 86_400_000,
          eventEndMs,
        );
        if (candStartMs >= eventEndMs) return null;
        if (rs < candEndMs && re > candStartMs) {
          const nextDay = new Date(re);
          nextDay.setHours(0, 0, 0, 0);
          if (nextDay.getTime() < re) {
            nextDay.setDate(nextDay.getDate() + 1);
          }
          candidate = nextDay;
        }
      }

      if (candidate.getTime() >= eventEndMs) return null;
      return candidate;
    },
    [selectedEvent, selectedStartObj],
  );

  const nextAvailableDate =
    selectedSlot && hasOverlap ? findNextAvailableDate(selectedSlot) : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!eventId) {
      toast.error('Vui lòng chọn sự kiện');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bannersService.createBooking({
        eventId: Number(eventId),
        slotNumber,
        startDate,
      });
      toast.success(res.message);
      router.push(`/organizer/banners/${res.booking.id}`);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể gửi đăng ký banner',
      );
    } finally {
      setSubmitting(false);
    }
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64" />
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-96 rounded-xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link
          href="/organizer/banners"
          className={buttonVariants({
            variant: 'ghost',
            size: 'sm',
            className: '-ml-2.5 text-muted-foreground',
          })}
        >
          <ArrowLeft className="size-4" />
          Quay lại danh sách Banner
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">
          Đăng ký vị trí Banner trang chủ
        </h1>
        <p className="text-sm text-muted-foreground">
          Mỗi suất hiển thị tối đa {BANNER_DURATION_DAYS} ngày. Admin duyệt
          xong bạn sẽ nhận email kèm mã thanh toán VietQR.
        </p>
      </div>

      {events.length === 0 ? (
        <Card className="p-8 text-center">
          <p className="text-sm text-muted-foreground">
            Bạn chưa có sự kiện đã duyệt nào đang diễn ra hoặc sắp diễn ra để
            đăng ký banner.
          </p>
          <Link
            href="/organizer/events"
            className={buttonVariants({ variant: 'outline', className: 'mt-4' })}
          >
            Xem danh sách sự kiện
          </Link>
        </Card>
      ) : (
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="grid gap-6 lg:grid-cols-3 lg:items-start"
        >
          <div className="space-y-6 lg:col-span-2">
            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  1. Chọn sự kiện &amp; ngày bắt đầu
                </CardTitle>
                <CardDescription>
                  Chỉ áp dụng cho sự kiện đã duyệt và chưa kết thúc.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 pt-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Sự kiện quảng bá</Label>
                  <Popover
                    open={eventPickerOpen}
                    onOpenChange={setEventPickerOpen}
                  >
                    <PopoverTrigger
                      render={
                        <Button
                          type="button"
                          variant="outline"
                          role="combobox"
                          aria-expanded={eventPickerOpen}
                          className="w-full justify-between font-normal"
                        >
                          <span className="truncate">
                            {selectedEvent?.title ?? 'Chọn sự kiện...'}
                          </span>
                          <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
                        </Button>
                      }
                    />
                    <PopoverContent
                      align="start"
                      className="w-(--anchor-width) min-w-72 p-0"
                    >
                      <Command>
                        <CommandInput placeholder="Tìm tên sự kiện..." />
                        <CommandList>
                          <CommandEmpty>
                            Không tìm thấy sự kiện phù hợp.
                          </CommandEmpty>
                          <CommandGroup>
                            {events.map((ev) => (
                              <CommandItem
                                key={ev.id}
                                value={ev.title}
                                data-checked={String(ev.id) === eventId}
                                onSelect={() => {
                                  setEventId(String(ev.id));
                                  setEventPickerOpen(false);
                                }}
                              >
                                <span className="truncate">{ev.title}</span>
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </CommandList>
                      </Command>
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-1.5">
                  <Label>Ngày bắt đầu hiển thị</Label>
                  <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                    <PopoverTrigger
                      render={
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full justify-start gap-2 font-normal"
                        >
                          <CalendarIcon className="size-4 text-primary" />
                          <span>
                            {formatDate(selectedStartObj.toISOString())}
                          </span>
                        </Button>
                      }
                    />
                    <PopoverContent align="start" className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={selectedStartObj}
                        onSelect={(date) => {
                          if (date) {
                            setStartDate(formatDateKey(date));
                            setCalendarOpen(false);
                          }
                        }}
                        disabled={{ before: today }}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="border-b">
                <CardTitle className="text-base">
                  2. Chọn vị trí Banner (1 – 5)
                </CardTitle>
                <CardDescription>
                  Vị trí càng nhỏ càng ưu tiên hiển thị đầu tiên trên trang chủ.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2.5 pt-4">
                {slots.map((slot) => {
                  const active = slot.slotNumber === slotNumber;
                  const startMs = selectedStartObj.getTime();
                  const endMs = computedEndDate.getTime();
                  const overlapping = slot.occupiedRanges.filter((r) => {
                    const rs = new Date(r.startAt).getTime();
                    const re = new Date(r.endAt).getTime();
                    return rs < endMs && re > startMs;
                  });
                  const busy = overlapping.length > 0;
                  const latestBusyEnd = busy
                    ? overlapping.reduce((max, r) => {
                        const rEnd = new Date(r.endAt).getTime();
                        return rEnd > max ? rEnd : max;
                      }, 0)
                    : 0;
                  return (
                    <button
                      key={slot.slotNumber}
                      type="button"
                      onClick={() => setSlotNumber(slot.slotNumber)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3.5 text-left transition-colors ${
                        active
                          ? 'border-primary bg-accent/60'
                          : 'border-border hover:bg-muted/50'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <p className="text-sm font-semibold text-foreground">
                          {slot.label}
                        </p>
                        <p
                          className={`text-xs ${
                            busy ? 'text-destructive' : 'text-emerald-700'
                          }`}
                        >
                          {busy
                            ? `Bận đến ${formatDate(new Date(latestBusyEnd).toISOString())}`
                            : 'Còn trống'}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-primary tabular-nums">
                        {formatCurrencyVnd(slot.pricePerWeek)} / 7 ngày
                      </span>
                    </button>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          <Card className="lg:sticky lg:top-20">
            <CardHeader className="border-b">
              <CardTitle className="text-base">Tóm tắt đăng ký</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              {selectedEvent?.bannerUrl ? (
                <div className="aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted">
                  <FallbackImage
                    src={selectedEvent.bannerUrl}
                    alt={selectedEvent.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}

              <div className="space-y-2.5 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-muted-foreground">Sự kiện</span>
                  <span className="text-right font-medium text-foreground">
                    {selectedEvent?.title ?? '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Vị trí</span>
                  <span className="font-medium text-foreground">
                    Vị trí {slotNumber}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Thời gian</span>
                  <span className="text-right font-medium tabular-nums">
                    {formatDate(selectedStartObj.toISOString())} –{' '}
                    {formatDate(computedEndDate.toISOString())}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="font-medium text-foreground">
                    Tổng chi phí
                  </span>
                  <span className="text-lg font-bold text-primary tabular-nums">
                    {formatCurrencyVnd(selectedSlot?.pricePerWeek ?? 0)}
                  </span>
                </div>
              </div>

              {hasOverlap ? (
                <div className="space-y-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  {nextAvailableDate ? (
                    <>
                      <p className="font-medium">
                        Vị trí {slotNumber} đang kín lịch trong khoảng ngày đã
                        chọn.
                      </p>
                      <Button
                        type="button"
                        size="xs"
                        variant="outline"
                        className="w-full border-primary/40 bg-white text-primary hover:bg-accent"
                        onClick={() =>
                          setStartDate(formatDateKey(nextAvailableDate))
                        }
                      >
                        Chọn ngày trống gần nhất (
                        {formatDate(nextAvailableDate.toISOString())})
                      </Button>
                    </>
                  ) : (
                    <p className="font-medium">
                      Vị trí {slotNumber} đã kín lịch đến khi sự kiện kết thúc,
                      vui lòng chọn vị trí khác.
                    </p>
                  )}
                </div>
              ) : null}

              <Button
                type="submit"
                size="lg"
                disabled={submitting || hasOverlap}
                className="w-full"
              >
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                Gửi yêu cầu duyệt
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                Chưa cần thanh toán ngay. Bạn chỉ thanh toán sau khi Admin
                duyệt.
              </p>
            </CardContent>
          </Card>
        </form>
      )}
    </div>
  );
}
