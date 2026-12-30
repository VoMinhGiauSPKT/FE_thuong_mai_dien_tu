'use client';

import { Loader2, Upload, X } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { SessionExpiredError } from '@/lib/api';
import { formatCurrencyVnd } from '@/lib/format';
import { validateUploadImageFile } from '@/lib/upload';
import { payoutsService } from '@/services/payouts.service';
import { uploadsService } from '@/services/uploads.service';

export interface PayoutDialogTarget {
  eventId: number;
  title: string;
  organizerName: string;
  organizerEmail: string;
  totalRevenue: number;
  platformFee: number;
  netPayout: number;
}

export function CreatePayoutDialog({
  item,
  open,
  onClose,
  onSuccess,
}: {
  item: PayoutDialogTarget | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [transferRef, setTransferRef] = React.useState('');
  const [proofImageUrl, setProofImageUrl] = React.useState<string | null>(null);
  const [note, setNote] = React.useState('');
  const [uploading, setUploading] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const validationError = validateUploadImageFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setUploading(true);
    try {
      const uploaded = await uploadsService.uploadImage(file);
      setProofImageUrl(uploaded.url);
      toast.success('Đã tải ảnh giao dịch lên');
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể tải ảnh lên',
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!item) return;

    const trimmedRef = transferRef.trim();
    if (!trimmedRef) {
      toast.error('Vui lòng nhập mã giao dịch ngân hàng');
      return;
    }

    if (!proofImageUrl) {
      toast.error('Vui lòng tải lên hình ảnh giao dịch');
      return;
    }

    setSubmitting(true);
    try {
      const res = await payoutsService.createPayout(item.eventId, {
        transferRef: trimmedRef,
        proofImageUrl,
        note: note.trim() || undefined,
      });
      toast.success(res.message);
      onSuccess();
      onClose();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Không thể ghi nhận giải ngân',
      );
    } finally {
      setSubmitting(false);
    }
  }

  const isBusy = submitting || uploading;

  return (
    <Dialog
      open={open && Boolean(item)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isBusy) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Xác nhận giải ngân</DialogTitle>
        </DialogHeader>

        {item ? (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="space-y-2.5 rounded-lg border border-border bg-muted/30 p-4">
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-muted-foreground">Tổng doanh thu</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCurrencyVnd(item.totalRevenue)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="text-muted-foreground">Phí sàn (5%)</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatCurrencyVnd(item.platformFee)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-border pt-2.5">
                <span className="text-sm font-medium text-foreground">
                  Số tiền cần giải ngân (95%)
                </span>
                <span className="text-lg font-bold text-emerald-700 tabular-nums">
                  {formatCurrencyVnd(item.netPayout)}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="payout-ref">Mã giao dịch ngân hàng *</Label>
              <Input
                id="payout-ref"
                placeholder="VD: FT26364123456"
                value={transferRef}
                onChange={(e) => setTransferRef(e.target.value)}
                maxLength={100}
                disabled={isBusy}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Hình ảnh giao dịch *</Label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={(e) => void handleFileChange(e)}
              />

              {proofImageUrl ? (
                <div className="relative overflow-hidden rounded-lg border border-border bg-muted/20">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={proofImageUrl}
                    alt="Hình ảnh giao dịch chuyển khoản"
                    className="max-h-48 w-full object-contain bg-white"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-xs"
                    aria-label="Xóa ảnh giao dịch"
                    disabled={isBusy}
                    onClick={() => setProofImageUrl(null)}
                    className="absolute top-2 right-2 shadow-xs"
                  >
                    <X className="size-3.5" />
                  </Button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/20 px-4 py-6 text-xs text-muted-foreground transition-colors hover:border-primary/40 hover:bg-accent/40 hover:text-foreground disabled:opacity-60"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="size-5 animate-spin text-primary" />
                      <span>Đang tải ảnh lên...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="size-5" />
                      <span>Bấm để tải ảnh biên lai chuyển khoản</span>
                      <span className="text-[11px] opacity-75">
                        JPG, PNG, WEBP, GIF
                      </span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="payout-note">Ghi chú (tùy chọn)</Label>
              <Textarea
                id="payout-note"
                placeholder="Số tài khoản nhận, nội dung chuyển khoản..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                maxLength={1000}
                disabled={isBusy}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isBusy}
                onClick={onClose}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isBusy || !proofImageUrl}>
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : null}
                Xác nhận đã giải ngân
              </Button>
            </DialogFooter>
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
