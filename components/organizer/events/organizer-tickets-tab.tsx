'use client';

import {
  Loader2,
  Pencil,
  Plus,
  Save,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { SessionExpiredError } from '@/lib/api';
import { formatCurrencyVnd } from '@/lib/format';
import { preloadImageThenClear, validateUploadImageFile } from '@/lib/upload';
import { ticketsService } from '@/services/tickets.service';
import { uploadsService } from '@/services/uploads.service';
import type { EventStatus } from '@/types/event';
import type { TicketTier } from '@/types/ticket';

interface OrganizerTicketsTabProps {
  eventId: number;
  eventStatus: EventStatus;
  onEventStatusChange?: (nextStatus: EventStatus) => void;
}

interface TierFormState {
  name: string;
  price: string;
  totalQuantity: string;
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
  const isCompleted = eventStatus === 'COMPLETED';

  const [loading, setLoading] = React.useState(true);
  const [seatMapUrl, setSeatMapUrl] = React.useState<string | null>(null);
  const [ticketTiers, setTicketTiers] = React.useState<TicketTier[]>([]);

  // Inline create / edit form state
  const [formOpen, setFormOpen] = React.useState(false);
  const [editingTier, setEditingTier] = React.useState<TicketTier | null>(null);
  const [form, setForm] = React.useState<TierFormState>(EMPTY_FORM);
  const [savingTier, setSavingTier] = React.useState(false);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = React.useState<TicketTier | null>(
    null,
  );
  const [deletingTier, setDeletingTier] = React.useState(false);

  // Seat map upload state
  const [uploadingSeatMap, setUploadingSeatMap] = React.useState(false);
  const [localSeatMapPreview, setLocalSeatMapPreview] = React.useState<
    string | null
  >(null);

  React.useEffect(() => {
    return () => {
      if (localSeatMapPreview) {
        URL.revokeObjectURL(localSeatMapPreview);
      }
    };
  }, [localSeatMapPreview]);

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
    if (!file) return;

    const validationError = validateUploadImageFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    const preview = URL.createObjectURL(file);
    setLocalSeatMapPreview(preview);
    setUploadingSeatMap(true);

    try {
      const uploaded = await uploadsService.uploadImage(file);
      const res = await ticketsService.updateSeatMap(eventId, {
        seatMapUrl: uploaded.url,
      });
      setSeatMapUrl(res.seatMapUrl);
      if (res.eventStatus) {
        onEventStatusChange?.(res.eventStatus);
      }
      preloadImageThenClear(res.seatMapUrl, () => {
        setLocalSeatMapPreview(null);
      });
      toast.success(res.message);
    } catch (err) {
      setLocalSeatMapPreview(null);
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể tải lên ảnh sơ đồ vùng',
      );
    } finally {
      setUploadingSeatMap(false);
    }
  }

  async function handleRemoveSeatMap() {
    setUploadingSeatMap(true);
    try {
      const res = await ticketsService.updateSeatMap(eventId, {
        seatMapUrl: null,
      });
      setSeatMapUrl(res.seatMapUrl);
      setLocalSeatMapPreview(null);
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
      setUploadingSeatMap(false);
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
  const parsedPricePreview = Number(form.price);
  const pricePreviewText =
    form.price.trim() !== '' &&
    Number.isFinite(parsedPricePreview) &&
    parsedPricePreview >= 0
      ? formatCurrencyVnd(parsedPricePreview)
      : null;

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
        {/* Cột trái: Danh sách vùng vé */}
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <Card>
            <CardHeader className="border-b">
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle>Danh sách vùng vé</CardTitle>
                <Badge variant="secondary">{ticketTiers.length} vùng</Badge>
              </div>
              {!isCompleted ? (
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
                <form
                  noValidate
                  onSubmit={(e) => void handleSubmitTier(e)}
                  className="space-y-4 rounded-xl border border-primary/25 bg-muted/20 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold">
                      {editingTier
                        ? `Chỉnh sửa vùng: ${editingTier.name}`
                        : 'Thêm vùng vé mới'}
                    </h3>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={savingTier}
                      onClick={closeForm}
                      aria-label="Đóng biểu mẫu"
                    >
                      <X className="size-4" />
                    </Button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="tier-name">
                        Tên vùng <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="tier-name"
                        value={form.name}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        placeholder="VD: Vùng ghế VIP"
                        maxLength={100}
                        disabled={savingTier}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="tier-price">
                          Giá vé (VND){' '}
                          <span className="text-destructive">*</span>
                        </Label>
                        {pricePreviewText ? (
                          <span className="text-xs font-medium text-primary">
                            {pricePreviewText}
                          </span>
                        ) : null}
                      </div>
                      <Input
                        id="tier-price"
                        type="number"
                        min={0}
                        step="any"
                        value={form.price}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            price: e.target.value,
                          }))
                        }
                        placeholder="200000"
                        disabled={savingTier}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="tier-quantity">
                        Số lượng chỗ <span className="text-destructive">*</span>
                      </Label>
                      <Input
                        id="tier-quantity"
                        type="number"
                        min={Math.max(1, editingTier?.soldQuantity ?? 1)}
                        step={1}
                        value={form.totalQuantity}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            totalQuantity: e.target.value,
                          }))
                        }
                        placeholder="100"
                        disabled={savingTier}
                      />
                      {editingTier && editingTier.soldQuantity > 0 ? (
                        <p className="text-[11px] text-muted-foreground">
                          Đã bán {editingTier.soldQuantity} vé
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={savingTier}
                      onClick={closeForm}
                    >
                      Hủy
                    </Button>
                    <Button type="submit" size="sm" disabled={savingTier}>
                      {savingTier ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <Save className="size-4" />
                      )}
                      {editingTier ? 'Lưu thay đổi' : 'Tạo vùng vé'}
                    </Button>
                  </div>
                </form>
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

                        {!isCompleted ? (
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

        {/* Cột phải: Ảnh sơ đồ vùng */}
        <div className="space-y-4">
          <SeatMapCard
            imageUrl={displayedSeatMap}
            title="Ảnh sơ đồ vùng"
            editable={!isCompleted}
            uploading={uploadingSeatMap}
            uploadingText="Đang cập nhật sơ đồ..."
            disabled={uploadingSeatMap}
            emptyText="Sự kiện chưa có ảnh sơ đồ vùng"
            footerNote="Ảnh sơ đồ giúp khách hàng dễ hình dung vị trí từng vùng vé trước khi đặt mua."
            onFileSelect={(e) => void handleSeatMapFileChange(e)}
            onRemove={() => void handleRemoveSeatMap()}
          />
        </div>
      </div>

      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !deletingTier) {
            setDeleteTarget(null);
          }
        }}
      >
        <DialogContent showCloseButton={!deletingTier}>
          <DialogHeader>
            <DialogTitle>Xác nhận xóa vùng vé</DialogTitle>
            <DialogDescription>
              Bạn có chắc muốn xóa vùng vé{' '}
              <span className="font-medium text-foreground">
                {deleteTarget?.name}
              </span>
              ? Hành động này không thể hoàn tác.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={deletingTier}
              onClick={() => setDeleteTarget(null)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deletingTier}
              onClick={() => void handleConfirmDelete()}
            >
              {deletingTier ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              Xóa vùng vé
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
