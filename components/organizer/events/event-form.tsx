'use client';

import { ArrowLeft, Loader2, Send } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { toast } from 'sonner';
import { EventBannerCard } from '@/components/organizer/events/form/event-banner-card';
import { EventBasicInfoCard } from '@/components/organizer/events/form/event-basic-info-card';
import {
  EventInitialTiersTab,
  type TicketTierDraft,
} from '@/components/organizer/events/form/event-initial-tiers-tab';
import { EventScheduleLocationCard } from '@/components/organizer/events/form/event-schedule-location-card';
import { OrganizerTicketsTab } from '@/components/organizer/events/organizer-tickets-tab';
import { EventStatusBadge } from '@/components/shared/event-status-badge';
import { ImageCropDialog } from '@/components/shared/image-crop-dialog';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useImageUpload } from '@/hooks/use-image-upload';
import { SessionExpiredError } from '@/lib/api';
import {
  HOTLINE_REGEX,
  MAX_EVENT_DESCRIPTION_WORDS,
} from '@/lib/constants';
import { toLocalDateTimeInputValue } from '@/lib/format';
import { EVENT_MEDIA_ASPECT_RATIO } from '@/lib/image-crop';
import { countWords } from '@/lib/string';
import { categoriesService } from '@/services/categories.service';
import { eventsService } from '@/services/events.service';
import { geocodingService } from '@/services/geocoding.service';
import type { Category } from '@/types/category';
import type { EventItem } from '@/types/event';
import type { CreateTicketTierPayload, SeatMapShape } from '@/types/ticket';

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
  const [hotline, setHotline] = React.useState(initialEvent?.hotline ?? '');
  const [latitude, setLatitude] = React.useState<number | null>(
    initialEvent?.latitude ?? null,
  );
  const [longitude, setLongitude] = React.useState<number | null>(
    initialEvent?.longitude ?? null,
  );

  const [geocoding, setGeocoding] = React.useState(false);
  const [seatMapUrl, setSeatMapUrl] = React.useState(
    initialEvent?.seatMapUrl ?? '',
  );
  const [currentStatus, setCurrentStatus] = React.useState(
    initialEvent?.status,
  );
  const nextTierKeyRef = React.useRef(2);
  const [tierDrafts, setTierDrafts] = React.useState<TicketTierDraft[]>([
    { key: 1, name: '', price: '', totalQuantity: '' },
  ]);
  const [submitting, setSubmitting] = React.useState(false);

  const {
    localPreview: localBannerPreview,
    setLocalPreview: setLocalBannerPreview,
    uploading: uploadingBanner,
    cropping: croppingBanner,
    cropOpen: bannerCropOpen,
    cropSrc: bannerCropSrc,
    uploadFile: uploadBannerFile,
    openCropForUrl: openBannerCropForUrl,
    confirmCrop: confirmBannerCrop,
    cancelCrop: cancelBannerCrop,
  } = useImageUpload({
    cropAspect: EVENT_MEDIA_ASPECT_RATIO,
  });

  const {
    localPreview: localSeatMapPreview,
    setLocalPreview: setLocalSeatMapPreview,
    uploading: uploadingSeatMap,
    cropping: croppingSeatMap,
    cropOpen: seatMapCropOpen,
    cropSrc: seatMapCropSrc,
    uploadFile: uploadSeatMapFile,
    openCropForUrl: openSeatMapCropForUrl,
    confirmCrop: confirmSeatMapCrop,
    cancelCrop: cancelSeatMapCrop,
  } = useImageUpload({
    cropAspect: EVENT_MEDIA_ASPECT_RATIO,
  });

  React.useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const data = await categoriesService.getPublicCategories();
        if (!ignore) setCategories(data);
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error('Không thể tải danh sách danh mục');
      } finally {
        if (!ignore) setLoadingCategories(false);
      }
    }

    void loadCategories();

    return () => {
      ignore = true;
    };
  }, []);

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
      prev.map((item) =>
        item.key === key ? { ...item, [field]: value } : item,
      ),
    );
  }

  function removeTierDraft(key: number) {
    setTierDrafts((prev) => prev.filter((item) => item.key !== key));
  }

  function applyDraftZones(
    shapesByTierKey: Record<number, SeatMapShape | null>,
  ) {
    setTierDrafts((prev) =>
      prev.map((item) => ({
        ...item,
        mapShape: shapesByTierKey[item.key] ?? null,
      })),
    );
  }

  function clearDraftZones() {
    setTierDrafts((prev) =>
      prev.map((item) =>
        item.mapShape ? { ...item, mapShape: null } : item,
      ),
    );
  }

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
      const coords = await geocodingService.lookupAddress(queryParts.join(', '));
      if (!coords) {
        toast.error(
          'Không tìm thấy tọa độ khớp địa chỉ này, hãy click trực tiếp trên bản đồ',
        );
        return;
      }
      setLatitude(coords.latitude);
      setLongitude(coords.longitude);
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

    const trimmedHotline = hotline.trim();
    if (trimmedHotline && !HOTLINE_REGEX.test(trimmedHotline)) {
      setActiveTab('overview');
      toast.error(
        'Hotline hỗ trợ không hợp lệ (6–20 ký tự, ví dụ: 0901234567 hoặc 1900 1234)',
      );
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
          mapShape: seatMapUrl.trim() ? (item.mapShape ?? null) : null,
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
      hotline: trimmedHotline || null,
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

  const isBusy =
    submitting ||
    uploadingBanner ||
    uploadingSeatMap ||
    croppingBanner ||
    croppingSeatMap;
  const previewSrc = localBannerPreview || bannerUrl.trim();
  const seatMapPreviewSrc = localSeatMapPreview || seatMapUrl.trim();
  const backHref =
    isEdit && initialEvent
      ? `/organizer/events/${initialEvent.id}`
      : '/organizer/events';
  const submitLabel = isEdit ? 'Cập nhật & Gửi duyệt' : 'Tạo & Gửi duyệt';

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
            {submitLabel}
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
            Điền đầy đủ thông tin, mô tả Markdown, lịch diễn và ghim tọa độ địa
            điểm trên bản đồ.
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
        <TabsList>
          <TabsTrigger value="overview">Tổng quan</TabsTrigger>
          <TabsTrigger value="tickets">Vùng vé &amp; Sơ đồ</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
            <div className="min-w-0 space-y-6 lg:col-span-2">
              <EventBannerCard
                previewSrc={previewSrc}
                uploading={uploadingBanner}
                disabled={isBusy}
                onFileSelect={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  void uploadBannerFile(file, {
                    onUploaded: setBannerUrl,
                    successMessage: 'Đã tải ảnh banner lên thành công',
                  });
                }}
                onRecrop={() => {
                  if (!previewSrc) return;
                  openBannerCropForUrl(
                    previewSrc,
                    {
                      onUploaded: setBannerUrl,
                      successMessage: 'Đã cắt và cập nhật ảnh banner',
                    },
                    'event-banner',
                  );
                }}
                onRemove={() => {
                  setLocalBannerPreview(null);
                  setBannerUrl('');
                }}
              />

              <EventBasicInfoCard
                title={title}
                categoryId={categoryId}
                hotline={hotline}
                description={description}
                categoryOptions={categoryOptions}
                loadingCategories={loadingCategories}
                disabled={isBusy}
                onTitleChange={setTitle}
                onCategoryChange={setCategoryId}
                onHotlineChange={setHotline}
                onDescriptionChange={setDescription}
              />
            </div>

            <EventScheduleLocationCard
              initialStatus={initialEvent?.status}
              rejectionReason={initialEvent?.rejectionReason}
              startTime={startTime}
              endTime={endTime}
              venueName={venueName}
              city={city}
              address={address}
              latitude={latitude}
              longitude={longitude}
              geocoding={geocoding}
              submitting={submitting}
              disabled={isBusy}
              submitLabel={submitLabel}
              onStartTimeChange={setStartTime}
              onEndTimeChange={setEndTime}
              onVenueNameChange={setVenueName}
              onCityChange={setCity}
              onAddressChange={setAddress}
              onCoordinatesChange={(lat, lng) => {
                setLatitude(lat);
                setLongitude(lng);
              }}
              onGeocode={() => void handleGeocodeAddress()}
              onSubmit={() => void submitEvent()}
            />
          </div>
        </TabsContent>

        <TabsContent value="tickets">
          {!isEdit ? (
            <EventInitialTiersTab
              tierDrafts={tierDrafts}
              seatMapPreviewSrc={seatMapPreviewSrc}
              uploadingSeatMap={uploadingSeatMap}
              submitting={submitting}
              disabled={isBusy}
              onAddTier={addTierDraft}
              onUpdateTier={updateTierDraft}
              onRemoveTier={removeTierDraft}
              onApplyDraftZones={applyDraftZones}
              onSeatMapSelect={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                void uploadSeatMapFile(file, {
                  onUploaded: (url) => {
                    setSeatMapUrl(url);
                    clearDraftZones();
                  },
                  successMessage: 'Đã tải ảnh sơ đồ vùng lên thành công',
                });
              }}
              onSeatMapRecrop={() => {
                if (!seatMapPreviewSrc) return;
                openSeatMapCropForUrl(
                  seatMapPreviewSrc,
                  {
                    onUploaded: (url) => {
                      setSeatMapUrl(url);
                      clearDraftZones();
                    },
                    successMessage: 'Đã cắt và cập nhật ảnh sơ đồ vùng',
                  },
                  'event-seat-map',
                );
              }}
              onSeatMapRemove={() => {
                setLocalSeatMapPreview(null);
                setSeatMapUrl('');
                clearDraftZones();
              }}
              onSubmit={() => void submitEvent()}
            />
          ) : initialEvent ? (
            <OrganizerTicketsTab
              eventId={initialEvent.id}
              eventStatus={currentStatus ?? initialEvent.status}
              onEventStatusChange={setCurrentStatus}
            />
          ) : null}
        </TabsContent>
      </Tabs>

      <ImageCropDialog
        open={bannerCropOpen}
        imageSrc={bannerCropSrc}
        aspect={EVENT_MEDIA_ASPECT_RATIO}
        title="Cắt ảnh Banner sự kiện (16:9)"
        processing={croppingBanner || uploadingBanner}
        onCancel={cancelBannerCrop}
        onConfirm={(area) => void confirmBannerCrop(area)}
      />

      <ImageCropDialog
        open={seatMapCropOpen}
        imageSrc={seatMapCropSrc}
        aspect={EVENT_MEDIA_ASPECT_RATIO}
        title="Cắt ảnh sơ đồ vùng (16:9)"
        processing={croppingSeatMap || uploadingSeatMap}
        onCancel={cancelSeatMapCrop}
        onConfirm={(area) => void confirmSeatMapCrop(area)}
      />
    </div>
  );
}
