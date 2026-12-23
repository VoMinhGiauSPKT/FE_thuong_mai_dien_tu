'use client';

import {
  ArrowLeft,
  CalendarClock,
  ImagePlus,
  LocateFixed,
  Loader2,
  MapPin,
  MessageSquareX,
  Plus,
  Send,
  Ticket,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { EventLocationPicker } from '@/components/maps/event-location-picker';
import { OrganizerTicketsTab } from '@/components/organizer/events/organizer-tickets-tab';
import { EventStatusBadge } from '@/components/shared/event-status-badge';
import { FallbackImage } from '@/components/shared/fallback-image';
import { MarkdownEditor } from '@/components/shared/markdown-editor';
import { SeatMapCard } from '@/components/shared/seat-map-card';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SessionExpiredError } from '@/lib/api';
import { MAX_EVENT_DESCRIPTION_WORDS } from '@/lib/constants';
import {
  formatCurrencyVnd,
  toLocalDateTimeInputValue,
} from '@/lib/format';
import { countWords } from '@/lib/string';
import { preloadImageThenClear, validateUploadImageFile } from '@/lib/upload';
import { categoriesService } from '@/services/categories.service';
import { eventsService } from '@/services/events.service';
import { uploadsService } from '@/services/uploads.service';
import type { Category } from '@/types/category';
import type { EventItem } from '@/types/event';
import type { CreateTicketTierPayload } from '@/types/ticket';

interface TicketTierDraft {
  key: number;
  name: string;
  price: string;
  totalQuantity: string;
}

interface EventFormProps {
  initialEvent?: EventItem;
}

export function EventForm({ initialEvent }: EventFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialEvent);
  const [activeTab, setActiveTab] = React.useState<'overview' | 'tickets'>(
    'overview',
  );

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

  // Seat map & initial ticket tiers (used during event creation)
  const [seatMapUrl, setSeatMapUrl] = React.useState(
    initialEvent?.seatMapUrl ?? '',
  );
  const [uploadingSeatMap, setUploadingSeatMap] = React.useState(false);
  const [localSeatMapPreview, setLocalSeatMapPreview] = React.useState<
    string | null
  >(null);
  const [currentStatus, setCurrentStatus] = React.useState(
    initialEvent?.status,
  );
  const nextTierKeyRef = React.useRef(2);
  const [tierDrafts, setTierDrafts] = React.useState<TicketTierDraft[]>([
    { key: 1, name: '', price: '', totalQuantity: '' },
  ]);

  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  React.useEffect(() => {
    return () => {
      if (localSeatMapPreview) {
        URL.revokeObjectURL(localSeatMapPreview);
      }
    };
  }, [localSeatMapPreview]);

  async function uploadImageToCloudinary(
    event: React.ChangeEvent<HTMLInputElement>,
    options: {
      setLocalPreview: React.Dispatch<React.SetStateAction<string | null>>;
      setUploading: React.Dispatch<React.SetStateAction<boolean>>;
      onUploaded: (url: string) => void;
      successMessage: string;
    },
  ) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const validationError = validateUploadImageFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    const preview = URL.createObjectURL(file);
    options.setLocalPreview(preview);
    options.setUploading(true);

    try {
      const uploaded = await uploadsService.uploadImage(file);
      options.onUploaded(uploaded.url);
      preloadImageThenClear(uploaded.url, () => {
        options.setLocalPreview(null);
      });
      toast.success(options.successMessage);
    } catch (err) {
      options.setLocalPreview(null);
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể tải ảnh lên',
      );
    } finally {
      options.setUploading(false);
    }
  }

  function addTierDraft() {
    const key = nextTierKeyRef.current++;
    setTierDrafts((prev) => [
      ...prev,
      { key, name: '', price: '', totalQuantity: '' },
    ]);
  }

  function updateTierDraft(
    key: number,
    field: 'name' | 'price' | 'totalQuantity',
    value: string,
  ) {
    setTierDrafts((prev) =>
      prev.map((item) => (item.key === key ? { ...item, [field]: value } : item)),
    );
  }

  function removeTierDraft(key: number) {
    setTierDrafts((prev) => prev.filter((item) => item.key !== key));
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
      setActiveTab('overview');
      toast.error('Vui lòng chọn danh mục sự kiện');
      return;
    }

    if (!title.trim()) {
      setActiveTab('overview');
      toast.error('Vui lòng nhập tên sự kiện');
      return;
    }
    if (!description.trim()) {
      setActiveTab('overview');
      toast.error('Vui lòng nhập mô tả sự kiện');
      return;
    }
    if (countWords(description) > MAX_EVENT_DESCRIPTION_WORDS) {
      setActiveTab('overview');
      toast.error(
        `Mô tả sự kiện không được vượt quá ${MAX_EVENT_DESCRIPTION_WORDS} từ`,
      );
      return;
    }
    if (!startTime || !endTime) {
      setActiveTab('overview');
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
      setActiveTab('overview');
      toast.error('Thời gian kết thúc phải sau thời gian bắt đầu');
      return;
    }

    if (!venueName.trim() || !address.trim() || !city.trim()) {
      setActiveTab('overview');
      toast.error('Vui lòng nhập đầy đủ tên địa điểm, địa chỉ và thành phố');
      return;
    }

    if ((latitude === null) !== (longitude === null)) {
      setActiveTab('overview');
      toast.error('Vui lòng chọn đủ cả vĩ độ và kinh độ hoặc xóa cả hai');
      return;
    }

    let parsedTicketTiers: CreateTicketTierPayload[] | undefined;
    if (!isEdit) {
      if (tierDrafts.length === 0) {
        setActiveTab('tickets');
        toast.error('Vui lòng thêm ít nhất 1 vùng vé cho sự kiện');
        return;
      }

      const seenNames = new Set<string>();
      const builtTiers: CreateTicketTierPayload[] = [];

      for (let idx = 0; idx < tierDrafts.length; idx++) {
        const item = tierDrafts[idx];
        const rowLabel = `Vùng vé #${idx + 1}`;
        const trimmedName = item.name.trim();
        if (!trimmedName) {
          setActiveTab('tickets');
          toast.error(`${rowLabel}: Vui lòng nhập tên vùng`);
          return;
        }

        const lowerName = trimmedName.toLowerCase();
        if (seenNames.has(lowerName)) {
          setActiveTab('tickets');
          toast.error(`Tên vùng vé "${trimmedName}" bị trùng`);
          return;
        }
        seenNames.add(lowerName);

        const parsedPrice = Number(item.price);
        if (
          item.price.trim() === '' ||
          !Number.isFinite(parsedPrice) ||
          parsedPrice < 0
        ) {
          setActiveTab('tickets');
          toast.error(`${rowLabel}: Giá vé phải là số lớn hơn hoặc bằng 0`);
          return;
        }

        const parsedQty = Number(item.totalQuantity);
        if (
          item.totalQuantity.trim() === '' ||
          !Number.isInteger(parsedQty) ||
          parsedQty < 1
        ) {
          setActiveTab('tickets');
          toast.error(`${rowLabel}: Số lượng chỗ phải là số nguyên lớn hơn 0`);
          return;
        }

        builtTiers.push({
          name: trimmedName,
          price: parsedPrice,
          totalQuantity: parsedQty,
        });
      }

      parsedTicketTiers = builtTiers;
    }

    setSubmitting(true);

    const basePayload = {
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
        const res = await eventsService.updateEvent(
          initialEvent.id,
          basePayload,
        );
        toast.success(res.message);
      } else {
        const res = await eventsService.createEvent({
          ...basePayload,
          seatMapUrl: seatMapUrl.trim() || null,
          ticketTiers: parsedTicketTiers,
        });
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

  const isBusy = submitting || uploadingImage || uploadingSeatMap;
  const previewSrc = localPreviewUrl || bannerUrl.trim();
  const seatMapPreviewSrc = localSeatMapPreview || seatMapUrl.trim();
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
                <EventStatusBadge
                  status={currentStatus ?? initialEvent.status}
                />
              </>
            ) : null}
          </div>
          <p className="text-sm text-muted-foreground">
            Điền đầy đủ thông tin, mô tả Markdown, lịch diễn và ghim tọa độ
            địa điểm trên bản đồ.
          </p>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          if (value === 'overview' || value === 'tickets') {
            setActiveTab(value);
          }
        }}
        className="w-full space-y-6"
      >
        <TabsList
          variant="line"
          className="w-full justify-start border-b border-border"
        >
          <TabsTrigger value="overview">Tổng quan</TabsTrigger>
          <TabsTrigger value="tickets">Vùng vé &amp; Sơ đồ</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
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
                onChange={(e) =>
                  void uploadImageToCloudinary(e, {
                    setLocalPreview: setLocalPreviewUrl,
                    setUploading: setUploadingImage,
                    onUploaded: setBannerUrl,
                    successMessage: 'Đã tải ảnh banner lên thành công',
                  })
                }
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
        </TabsContent>

        <TabsContent value="tickets">
          {!isEdit ? (
            <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
              <div className="min-w-0 space-y-4 lg:col-span-2">
                <Card>
                  <CardHeader className="border-b">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="flex items-center gap-2">
                        <Ticket className="size-4 text-primary" />
                        Vùng vé mở bán
                      </CardTitle>
                      <Badge variant="secondary">
                        {tierDrafts.length} vùng
                      </Badge>
                    </div>
                    <CardAction>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={addTierDraft}
                      >
                        <Plus className="size-4" />
                        Thêm vùng vé
                      </Button>
                    </CardAction>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {tierDrafts.map((tier, index) => {
                      const parsedPrice = Number(tier.price);
                      const pricePreview =
                        tier.price.trim() !== '' &&
                        Number.isFinite(parsedPrice) &&
                        parsedPrice >= 0
                          ? formatCurrencyVnd(parsedPrice)
                          : null;

                      return (
                        <div
                          key={tier.key}
                          className="space-y-3 rounded-xl border border-border bg-muted/20 p-4"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-muted-foreground">
                              Vùng vé #{index + 1}
                            </span>
                            {tierDrafts.length > 1 ? (
                              <Button
                                type="button"
                                variant="ghost"
                                size="xs"
                                disabled={isBusy}
                                onClick={() => removeTierDraft(tier.key)}
                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              >
                                <Trash2 className="size-3.5" />
                                Xóa
                              </Button>
                            ) : null}
                          </div>

                          <div className="grid gap-3 sm:grid-cols-3">
                            <div className="space-y-1.5">
                              <Label htmlFor={`tier-name-${tier.key}`}>
                                Tên vùng{' '}
                                <span className="text-destructive">*</span>
                              </Label>
                              <Input
                                id={`tier-name-${tier.key}`}
                                value={tier.name}
                                onChange={(e) =>
                                  updateTierDraft(
                                    tier.key,
                                    'name',
                                    e.target.value,
                                  )
                                }
                                placeholder="VD: Vùng ghế VIP"
                                maxLength={100}
                                disabled={isBusy}
                              />
                            </div>

                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <Label htmlFor={`tier-price-${tier.key}`}>
                                  Giá vé (VND){' '}
                                  <span className="text-destructive">*</span>
                                </Label>
                                {pricePreview ? (
                                  <span className="text-[11px] font-medium text-primary">
                                    {pricePreview}
                                  </span>
                                ) : null}
                              </div>
                              <Input
                                id={`tier-price-${tier.key}`}
                                type="number"
                                min={0}
                                step="any"
                                value={tier.price}
                                onChange={(e) =>
                                  updateTierDraft(
                                    tier.key,
                                    'price',
                                    e.target.value,
                                  )
                                }
                                placeholder="200000"
                                disabled={isBusy}
                              />
                            </div>

                            <div className="space-y-1.5">
                              <Label htmlFor={`tier-qty-${tier.key}`}>
                                Số lượng chỗ{' '}
                                <span className="text-destructive">*</span>
                              </Label>
                              <Input
                                id={`tier-qty-${tier.key}`}
                                type="number"
                                min={1}
                                step={1}
                                value={tier.totalQuantity}
                                onChange={(e) =>
                                  updateTierDraft(
                                    tier.key,
                                    'totalQuantity',
                                    e.target.value,
                                  )
                                }
                                placeholder="100"
                                disabled={isBusy}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-4">
                <SeatMapCard
                  imageUrl={seatMapPreviewSrc}
                  title="Ảnh sơ đồ vùng (tùy chọn)"
                  editable
                  uploading={uploadingSeatMap}
                  uploadingText="Đang tải ảnh lên Cloudinary..."
                  disabled={isBusy}
                  inputId="event-seat-map-file"
                  onFileSelect={(e) =>
                    void uploadImageToCloudinary(e, {
                      setLocalPreview: setLocalSeatMapPreview,
                      setUploading: setUploadingSeatMap,
                      onUploaded: setSeatMapUrl,
                      successMessage: 'Đã tải ảnh sơ đồ vùng lên thành công',
                    })
                  }
                  onRemove={() => {
                    setLocalSeatMapPreview(null);
                    setSeatMapUrl('');
                  }}
                />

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
                  Tạo &amp; Gửi duyệt
                </Button>
              </div>
            </div>
          ) : initialEvent ? (
            <OrganizerTicketsTab
              eventId={initialEvent.id}
              eventStatus={currentStatus ?? initialEvent.status}
              onEventStatusChange={setCurrentStatus}
            />
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}
