'use client';

import {
  ArrowLeft,
  CalendarClock,
  ImagePlus,
  LocateFixed,
  Loader2,
  MapPin,
  MessageSquareX,
  Send,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { EventLocationPicker } from '@/components/maps/event-location-picker';
import { EventStatusBadge } from '@/components/shared/event-status-badge';
import { FallbackImage } from '@/components/shared/fallback-image';
import { MarkdownEditor } from '@/components/shared/markdown-editor';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { SessionExpiredError } from '@/lib/api';
import {
  ALLOWED_BANNER_IMAGE_TYPES,
  MAX_BANNER_IMAGE_BYTES,
  MAX_EVENT_DESCRIPTION_WORDS,
} from '@/lib/constants';
import { countWords } from '@/lib/string';
import { categoriesService } from '@/services/categories.service';
import { eventsService } from '@/services/events.service';
import { uploadsService } from '@/services/uploads.service';
import type { Category } from '@/types/category';
import type { EventItem } from '@/types/event';

function toLocalDateTimeInputValue(isoString?: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const tzOffsetMs = date.getTimezoneOffset() * 60 * 1000;
  return new Date(date.getTime() - tzOffsetMs).toISOString().slice(0, 16);
}

interface EventFormProps {
  initialEvent?: EventItem;
}

export function EventForm({ initialEvent }: EventFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialEvent);

  const [categories, setCategories] = React.useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = React.useState(true);

  const [categoryId, setCategoryId] = React.useState<string>(
    initialEvent ? String(initialEvent.categoryId) : '',
  );
  const [title, setTitle] = React.useState(initialEvent?.title ?? '');
  const [bannerUrl, setBannerUrl] = React.useState(
    initialEvent?.bannerUrl ?? '',
  );
  const [description, setDescription] = React.useState(
    initialEvent?.description ?? '',
  );
  const [startTime, setStartTime] = React.useState(
    toLocalDateTimeInputValue(initialEvent?.startTime),
  );
  const [endTime, setEndTime] = React.useState(
    toLocalDateTimeInputValue(initialEvent?.endTime),
  );
  const [venueName, setVenueName] = React.useState(
    initialEvent?.venueName ?? '',
  );
  const [address, setAddress] = React.useState(initialEvent?.address ?? '');
  const [city, setCity] = React.useState(initialEvent?.city ?? '');
  const [latitude, setLatitude] = React.useState<number | null>(
    initialEvent?.latitude ?? null,
  );
  const [longitude, setLongitude] = React.useState<number | null>(
    initialEvent?.longitude ?? null,
  );

  const [geocoding, setGeocoding] = React.useState(false);
  const [uploadingImage, setUploadingImage] = React.useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = React.useState<string | null>(
    null,
  );
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  async function handleBannerFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!ALLOWED_BANNER_IMAGE_TYPES.has(file.type)) {
      toast.error('Chỉ hỗ trợ ảnh JPG, PNG, WEBP hoặc GIF');
      return;
    }

    if (file.size > MAX_BANNER_IMAGE_BYTES) {
      toast.error('Dung lượng ảnh tối đa là 5MB');
      return;
    }

    const preview = URL.createObjectURL(file);
    setLocalPreviewUrl(preview);
    setUploadingImage(true);

    try {
      const uploaded = await uploadsService.uploadImage(file);
      setBannerUrl(uploaded.url);
      setLocalPreviewUrl(null);
      toast.success('Đã tải ảnh banner lên thành công');
    } catch (err) {
      setLocalPreviewUrl(null);
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể tải ảnh lên',
      );
    } finally {
      setUploadingImage(false);
    }
  }

  React.useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const data = await categoriesService.getPublicCategories();
        if (!ignore) {
          setCategories(data);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error('Không thể tải danh sách danh mục');
      } finally {
        if (!ignore) {
          setLoadingCategories(false);
        }
      }
    }

    void loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

  // Preserve old paused category when editing an existing event
  const categoryOptions = React.useMemo(() => {
    const options = categories.map((item) => ({
      value: String(item.id),
      label: item.name,
    }));

    if (
      initialEvent?.category &&
      !categories.some((item) => item.id === initialEvent.categoryId)
    ) {
      options.unshift({
        value: String(initialEvent.category.id),
        label: `${initialEvent.category.name} (Tạm ngừng)`,
      });
    }

    return options;
  }, [categories, initialEvent]);

  const selectedCategoryLabel =
    categoryOptions.find((item) => item.value === categoryId)?.label ?? '';

  async function handleGeocodeAddress() {
    const queryParts = [venueName, address, city]
      .map((part) => part.trim())
      .filter(Boolean);
    if (queryParts.length === 0) {
      toast.error('Vui lòng nhập tên địa điểm, địa chỉ hoặc thành phố để tìm');
      return;
    }

    setGeocoding(true);
    try {
      const q = encodeURIComponent(queryParts.join(', '));
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${q}`,
        {
          headers: {
            Accept: 'application/json',
          },
        },
      );

      if (!res.ok) {
        throw new Error('Không thể kết nối dịch vụ tìm tọa độ');
      }

      const results = (await res.json()) as Array<{
        lat: string;
        lon: string;
      }>;
      if (!results.length) {
        toast.error(
          'Không tìm thấy tọa độ khớp địa chỉ này, hãy click trực tiếp trên bản đồ',
        );
        return;
      }

      const nextLat = Number(Number(results[0].lat).toFixed(6));
      const nextLng = Number(Number(results[0].lon).toFixed(6));
      setLatitude(nextLat);
      setLongitude(nextLng);
      toast.success('Đã ghim tọa độ theo địa chỉ');
    } catch {
      toast.error(
        'Không thể tìm tọa độ tự động, bạn có thể click chọn trên bản đồ',
      );
    } finally {
      setGeocoding(false);
    }
  }

  async function submitEvent() {
    const parsedCategoryId = Number(categoryId);
    if (!parsedCategoryId || Number.isNaN(parsedCategoryId)) {
      toast.error('Vui lòng chọn danh mục sự kiện');
      return;
    }

    if (!title.trim()) {
      toast.error('Vui lòng nhập tên sự kiện');
      return;
    }
    if (!description.trim()) {
      toast.error('Vui lòng nhập mô tả sự kiện');
      return;
    }
    if (countWords(description) > MAX_EVENT_DESCRIPTION_WORDS) {
      toast.error(
        `Mô tả sự kiện không được vượt quá ${MAX_EVENT_DESCRIPTION_WORDS} từ`,
      );
      return;
    }
    if (!startTime || !endTime) {
      toast.error('Vui lòng chọn thời gian bắt đầu và kết thúc');
      return;
    }

    const startDate = new Date(startTime);
    const endDate = new Date(endTime);
    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime()) ||
      endDate.getTime() <= startDate.getTime()
    ) {
      toast.error('Thời gian kết thúc phải sau thời gian bắt đầu');
      return;
    }

    if (!venueName.trim() || !address.trim() || !city.trim()) {
      toast.error('Vui lòng nhập đầy đủ tên địa điểm, địa chỉ và thành phố');
      return;
    }

    if ((latitude === null) !== (longitude === null)) {
      toast.error('Vui lòng chọn đủ cả vĩ độ và kinh độ hoặc xóa cả hai');
      return;
    }

    setSubmitting(true);

    const payload = {
      categoryId: parsedCategoryId,
      title: title.trim(),
      bannerUrl: bannerUrl.trim() || null,
      description: description.trim(),
      venueName: venueName.trim(),
      address: address.trim(),
      city: city.trim(),
      latitude,
      longitude,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
    };

    try {
      if (isEdit && initialEvent) {
        const res = await eventsService.updateEvent(initialEvent.id, payload);
        toast.success(res.message);
      } else {
        const res = await eventsService.createEvent(payload);
        toast.success(res.message);
      }
      router.push('/organizer/events');
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(err instanceof Error ? err.message : 'Không thể lưu sự kiện');
    } finally {
      setSubmitting(false);
    }
  }

  const isBusy = submitting || uploadingImage;
  const previewSrc = localPreviewUrl || bannerUrl.trim();
  const backHref =
    isEdit && initialEvent
      ? `/organizer/events/${initialEvent.id}`
      : '/organizer/events';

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
            {isEdit ? 'Quay lại chi tiết sự kiện' : 'Quay lại danh sách'}
          </Link>

          <Button
            type="button"
            size="sm"
            disabled={isBusy}
            onClick={() => void submitEvent()}
          >
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            {isEdit ? 'Cập nhật & Gửi duyệt' : 'Tạo & Gửi duyệt'}
          </Button>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">
              {isEdit ? 'Chỉnh sửa sự kiện' : 'Tạo sự kiện mới'}
            </h1>
            {isEdit && initialEvent ? (
              <>
                <Badge variant="secondary" className="font-mono text-xs">
                  #{initialEvent.id}
                </Badge>
                <EventStatusBadge status={initialEvent.status} />
              </>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">
            Điền đầy đủ thông tin, mô tả Markdown, lịch diễn và ghim tọa độ
            địa điểm trên bản đồ.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Card>
            <CardHeader className="border-b">
              <CardTitle>Ảnh Banner sự kiện</CardTitle>
              {previewSrc ? (
                <CardAction>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ImagePlus className="size-4" />
                      Đổi ảnh
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => {
                        setLocalPreviewUrl(null);
                        setBannerUrl('');
                      }}
                    >
                      <Trash2 className="size-4 text-destructive" />
                      Xóa ảnh
                    </Button>
                  </div>
                </CardAction>
              ) : null}
            </CardHeader>
            <CardContent>
              <input
                ref={fileInputRef}
                id="event-banner-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => void handleBannerFileChange(e)}
                disabled={isBusy}
              />

              {previewSrc ? (
                <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-muted/30">
                  <FallbackImage
                    src={previewSrc}
                    alt="Xem trước banner"
                    className="h-full w-full object-cover"
                  />
                  {uploadingImage ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/75 backdrop-blur-xs">
                      <Loader2 className="size-6 animate-spin text-primary" />
                      <span className="text-xs font-medium">
                        Đang tải ảnh lên Cloudinary...
                      </span>
                    </div>
                  ) : null}
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 text-center transition-colors hover:border-primary/50 hover:bg-muted/40 disabled:pointer-events-none disabled:opacity-50"
                >
                  {uploadingImage ? (
                    <Loader2 className="size-6 animate-spin text-primary" />
                  ) : (
                    <ImagePlus className="size-8 text-muted-foreground" />
                  )}
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">
                      Chọn ảnh banner từ thiết bị
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Khuyến nghị tỉ lệ 16:9 • JPG, PNG, WEBP, GIF (tối đa 5MB)
                    </p>
                  </div>
                </button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b">
              <CardTitle>Thông tin &amp; Mô tả sự kiện</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="event-title">
                  Tên sự kiện <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="event-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="VD: Đêm Nhạc Acoustic Sài Gòn"
                  maxLength={255}
                  disabled={isBusy}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="event-category">
                  Danh mục <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={categoryId}
                  onValueChange={(value) => setCategoryId(value ?? '')}
                  disabled={isBusy || loadingCategories}
                >
                  <SelectTrigger id="event-category" className="w-full">
                    <SelectValue>
                      {selectedCategoryLabel ||
                        (loadingCategories
                          ? 'Đang tải danh mục...'
                          : 'Chọn danh mục')}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="space-y-1.5">
                <Label htmlFor="event-description">
                  Mô tả chi tiết <span className="text-destructive">*</span>
                </Label>
                <MarkdownEditor
                  id="event-description"
                  value={description}
                  onChange={setDescription}
                  maxWords={MAX_EVENT_DESCRIPTION_WORDS}
                  height={380}
                  placeholder="Giới thiệu nội dung chương trình, nghệ sĩ tham gia, lưu ý khi tham dự..."
                  disabled={isBusy}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {initialEvent?.status === 'REJECTED' &&
          initialEvent.rejectionReason ? (
            <Card className="border-rose-200 bg-rose-50/50">
              <CardHeader className="border-b border-rose-200/70">
                <CardTitle className="flex items-center gap-2 text-rose-800">
                  <MessageSquareX className="size-4" />
                  Lý do từ chối lần trước
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-rose-900">
                  {initialEvent.rejectionReason}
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
                  onChange={(e) => setStartTime(e.target.value)}
                  disabled={isBusy}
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
                  onChange={(e) => setEndTime(e.target.value)}
                  disabled={isBusy}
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
                  disabled={geocoding || isBusy}
                  onClick={() => void handleGeocodeAddress()}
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
                  onChange={(e) => setVenueName(e.target.value)}
                  placeholder="VD: Nhà hát Hòa Bình"
                  maxLength={255}
                  disabled={isBusy}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="event-city">
                  Thành phố <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="event-city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="VD: Hồ Chí Minh"
                  maxLength={100}
                  disabled={isBusy}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="event-address">
                  Địa chỉ chi tiết <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="event-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="VD: 240 Đường 3/2, Phường 12, Quận 10"
                  disabled={isBusy}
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
                      <span className="font-medium text-emerald-600">
                        Đã ghim
                      </span>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => {
                          setLatitude(null);
                          setLongitude(null);
                        }}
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
                  onChange={(lat, lng) => {
                    setLatitude(lat);
                    setLongitude(lng);
                  }}
                />
              </div>
            </CardContent>
          </Card>

          <Button
            type="button"
            disabled={isBusy}
            onClick={() => void submitEvent()}
            className="w-full"
          >
            {submitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}
            {isEdit ? 'Cập nhật & Gửi duyệt' : 'Tạo & Gửi duyệt'}
          </Button>
        </div>
      </div>
    </div>
  );
}
