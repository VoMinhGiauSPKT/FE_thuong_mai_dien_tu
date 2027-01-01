'use client';

import { MapPinPen, Pencil, Plus, Ticket, Trash2 } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { DeleteTierDialog } from '@/components/organizer/events/delete-tier-dialog';
import { SeatMapZoneEditorDialog } from '@/components/organizer/events/seat-map-zone-editor-dialog';
import {
  TierInlineForm,
  type TierFormState,
} from '@/components/organizer/events/tier-inline-form';
import { ImageCropDialog } from '@/components/shared/image-crop-dialog';
import { SeatMapCard } from '@/components/shared/seat-map-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useImageUpload } from '@/hooks/use-image-upload';
import { SessionExpiredError } from '@/lib/api';
import { formatCurrencyVnd } from '@/lib/format';
import { EVENT_MEDIA_ASPECT_RATIO } from '@/lib/image-crop';
import { ticketsService } from '@/services/tickets.service';
import type { EventStatus } from '@/types/event';
import type { TicketTier } from '@/types/ticket';

interface OrganizerTicketsTabProps {
  eventId: number;
  eventStatus: EventStatus;
  onEventStatusChange?: (nextStatus: EventStatus) => void;
}

const EMPTY_FORM: TierFormState = {
  name: '',
  price: '',
  totalQuantity: '',
};

export function OrganizerTicketsTab({
  eventId,
  eventStatus,
  onEventStatusChange,
}: OrganizerTicketsTabProps) {
  const isLocked =
    eventStatus === 'PUBLISHED' || eventStatus === 'COMPLETED';

  const [loading, setLoading] = React.useState(true);
  const [seatMapUrl, setSeatMapUrl] = React.useState<string | null>(null);
  const [ticketTiers, setTicketTiers] = React.useState<TicketTier[]>([]);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editingTier, setEditingTier] = React.useState<TicketTier | null>(null);
  const [form, setForm] = React.useState<TierFormState>(EMPTY_FORM);
  const [savingTier, setSavingTier] = React.useState(false);

  const [deleteTarget, setDeleteTarget] = React.useState<TicketTier | null>(
    null,
  );
  const [deletingTier, setDeletingTier] = React.useState(false);
  const [removingSeatMap, setRemovingSeatMap] = React.useState(false);
  const [zoneEditorOpen, setZoneEditorOpen] = React.useState(false);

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
    fallbackErrorMessage: 'Không thể tải lên ảnh sơ đồ vùng',
    cropAspect: EVENT_MEDIA_ASPECT_RATIO,
  });

  React.useEffect(() => {
    let ignore = false;

    async function loadTickets() {
      setLoading(true);
      try {
        const res = await ticketsService.getOrganizerTickets(eventId);
        if (!ignore) {
          setSeatMapUrl(res.seatMapUrl);
          setTicketTiers(res.ticketTiers);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải danh sách vùng vé',
        );
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void loadTickets();

    return () => {
      ignore = true;
    };
  }, [eventId]);

  function openCreateForm() {
    setEditingTier(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  }

  function openEditForm(tier: TicketTier) {
    setEditingTier(tier);
    setForm({
      name: tier.name,
      price: String(tier.price),
      totalQuantity: String(tier.totalQuantity),
    });
    setFormOpen(true);
  }

  function closeForm() {
    if (savingTier) return;
    setFormOpen(false);
    setEditingTier(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmitTier(e: React.FormEvent) {
    e.preventDefault();

    const trimmedName = form.name.trim();
    if (!trimmedName) {
      toast.error('Vui lòng nhập tên vùng vé');
      return;
    }

    const parsedPrice = Number(form.price);
    if (
      form.price.trim() === '' ||
      !Number.isFinite(parsedPrice) ||
      parsedPrice < 0
    ) {
      toast.error('Giá vé phải là số lớn hơn hoặc bằng 0');
      return;
    }

    const parsedQty = Number(form.totalQuantity);
    if (
      form.totalQuantity.trim() === '' ||
      !Number.isInteger(parsedQty) ||
      parsedQty < 1
    ) {
      toast.error('Số lượng chỗ phải là số nguyên lớn hơn 0');
      return;
    }

    if (editingTier && parsedQty < editingTier.soldQuantity) {
      toast.error(
        `Số lượng chỗ không thể nhỏ hơn số vé đã bán (${editingTier.soldQuantity})`,
      );
      return;
    }

    const payload = {
      name: trimmedName,
      price: parsedPrice,
      totalQuantity: parsedQty,
    };

    setSavingTier(true);
    try {
      if (editingTier) {
        const res = await ticketsService.updateTicketTier(
          editingTier.id,
          payload,
        );
        setTicketTiers((prev) =>
          prev.map((item) =>
            item.id === editingTier.id ? res.ticketTier : item,
          ),
        );
        if (res.eventStatus) {
          onEventStatusChange?.(res.eventStatus);
        }
        toast.success(res.message);
      } else {
        const res = await ticketsService.createTicketTier(eventId, payload);
        setTicketTiers((prev) => [...prev, res.ticketTier]);
        if (res.eventStatus) {
          onEventStatusChange?.(res.eventStatus);
        }
        toast.success(res.message);
      }
      setFormOpen(false);
      setEditingTier(null);
      setForm(EMPTY_FORM);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể lưu vùng vé',
      );
    } finally {
      setSavingTier(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeletingTier(true);
    try {
      const res = await ticketsService.deleteTicketTier(deleteTarget.id);
      setTicketTiers((prev) =>
        prev.filter((item) => item.id !== deleteTarget.id),
      );
      if (editingTier?.id === deleteTarget.id) {
        setFormOpen(false);
        setEditingTier(null);
        setForm(EMPTY_FORM);
      }
      if (res.eventStatus) {
        onEventStatusChange?.(res.eventStatus);
      }
      toast.success(res.message);
      setDeleteTarget(null);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể xóa vùng vé',
      );
    } finally {
      setDeletingTier(false);
    }
  }

  async function handleSeatMapFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = '';
    await uploadSeatMapFile(file, {
      onUploaded: handlePersistSeatMapUrl,
      errorMessage: 'Không thể tải lên ảnh sơ đồ vùng',
    });
  }

  async function handlePersistSeatMapUrl(url: string) {
    const res = await ticketsService.updateSeatMap(eventId, {
      seatMapUrl: url,
    });
    setSeatMapUrl(res.seatMapUrl);
    if (res.eventStatus) {
      onEventStatusChange?.(res.eventStatus);
    }
    toast.success(res.message);
  }

  function handleRecropSeatMap() {
    const currentSrc = localSeatMapPreview || seatMapUrl;
    if (!currentSrc) return;
    openSeatMapCropForUrl(
      currentSrc,
      {
        onUploaded: handlePersistSeatMapUrl,
        errorMessage: 'Không thể cập nhật ảnh sơ đồ vùng',
      },
      `event-${eventId}-seat-map`,
    );
  }

  async function handleRemoveSeatMap() {
    setRemovingSeatMap(true);
    try {
      const res = await ticketsService.updateSeatMap(eventId, {
        seatMapUrl: null,
      });
      setSeatMapUrl(res.seatMapUrl);
      setLocalSeatMapPreview(null);
      if (res.seatMapUrl === null) {
        setTicketTiers((prev) =>
          prev.map((tier) => ({ ...tier, mapShape: null })),
        );
      }
      if (res.eventStatus) {
        onEventStatusChange?.(res.eventStatus);
      }
      toast.success(res.message);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể xóa ảnh sơ đồ vùng',
      );
    } finally {
      setRemovingSeatMap(false);
    }
  }

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-72 w-full rounded-xl lg:col-span-2" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  const displayedSeatMap = localSeatMapPreview || seatMapUrl;
  const seatMapBusy = uploadingSeatMap || removingSeatMap || croppingSeatMap;

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <Card>
            <CardHeader className="border-b">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>Danh sách vùng vé</CardTitle>
                <Badge variant="secondary">{ticketTiers.length} vùng</Badge>
              </div>
              {!isLocked ? (
                <CardAction>
                  <Button
                    type="button"
                    size="sm"
                    disabled={savingTier}
                    onClick={openCreateForm}
                  >
                    <Plus className="size-4" />
                    Thêm vùng vé
                  </Button>
                </CardAction>
              ) : null}
            </CardHeader>

            <CardContent className="space-y-4">
              {formOpen ? (
                <TierInlineForm
                  editingTier={editingTier}
                  form={form}
                  savingTier={savingTier}
                  onChange={setForm}
                  onClose={closeForm}
                  onSubmit={(e) => void handleSubmitTier(e)}
                />
              ) : null}

              {ticketTiers.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 py-12 text-center">
                  <Ticket className="size-8 text-muted-foreground/70" />
                  <p className="text-sm font-medium">Chưa có vùng vé nào</p>
                  <p className="max-w-md text-xs text-muted-foreground">
                    Nhấn nút &ldquo;+ Thêm vùng vé&rdquo; để tạo các khu vực vé
                    (VD: Vùng VIP, Fanzone, Phổ thông) cho sự kiện.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {ticketTiers.map((tier) => {
                    const isSoldOut = tier.availableQuantity <= 0;
                    return (
                      <div
                        key={tier.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-foreground">
                              {tier.name}
                            </p>
                            <Badge variant="secondary" className="font-semibold">
                              {formatCurrencyVnd(tier.price)}
                            </Badge>
                            {isSoldOut ? (
                              <Badge variant="destructive">Hết vé</Badge>
                            ) : (
                              <Badge
                                variant="outline"
                                className="border-emerald-200 bg-emerald-50 text-emerald-700"
                              >
                                Còn {tier.availableQuantity}/{tier.totalQuantity}{' '}
                                chỗ
                              </Badge>
                            )}
                          </div>

                          <p className="text-xs text-muted-foreground">
                            Đã bán:{' '}
                            <strong className="text-foreground">
                              {tier.soldQuantity}
                            </strong>
                            /{tier.totalQuantity}
                          </p>
                        </div>

                        {!isLocked ? (
                          <div className="flex shrink-0 items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={savingTier}
                              onClick={() => openEditForm(tier)}
                            >
                              <Pencil className="size-3.5" />
                              Sửa
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              disabled={tier.soldQuantity > 0 || savingTier}
                              title={
                                tier.soldQuantity > 0
                                  ? 'Không thể xóa vùng vé đã có người mua'
                                  : 'Xóa vùng vé'
                              }
                              onClick={() => setDeleteTarget(tier)}
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 className="size-3.5" />
                              Xóa
                            </Button>
                          </div>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <SeatMapCard
            imageUrl={displayedSeatMap}
            title="Ảnh sơ đồ vùng"
            ticketTiers={ticketTiers}
            editable={!isLocked}
            uploading={seatMapBusy}
            uploadingText="Đang cập nhật sơ đồ..."
            disabled={seatMapBusy}
            emptyText="Sự kiện chưa có ảnh sơ đồ vùng"
            footerNote="Ảnh sơ đồ giúp khách hàng dễ hình dung vị trí từng vùng vé trước khi đặt mua."
            headerExtraAction={
              !isLocked && seatMapUrl && ticketTiers.length > 0 ? (
                <Button
                  type="button"
                  size="sm"
                  disabled={seatMapBusy}
                  onClick={() => setZoneEditorOpen(true)}
                >
                  <MapPinPen className="size-4" />
                  Khoanh vùng
                </Button>
              ) : null
            }
            onFileSelect={(e) => void handleSeatMapFileChange(e)}
            onRecrop={handleRecropSeatMap}
            onRemove={() => void handleRemoveSeatMap()}
          />
        </div>
      </div>

      {seatMapUrl ? (
        <SeatMapZoneEditorDialog
          open={zoneEditorOpen}
          eventId={eventId}
          imageUrl={seatMapUrl}
          ticketTiers={ticketTiers}
          onOpenChange={setZoneEditorOpen}
          onSaved={(updatedTiers, nextStatus) => {
            setTicketTiers(updatedTiers);
            if (nextStatus) {
              onEventStatusChange?.(nextStatus);
            }
          }}
        />
      ) : null}

      <DeleteTierDialog
        target={deleteTarget}
        deleting={deletingTier}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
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
    </>
  );
}
