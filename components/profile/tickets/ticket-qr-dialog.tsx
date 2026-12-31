'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { QR_DIALOG_SIZE, TICKET_STATUS_DISPLAY } from '@/lib/constants';
import type { MyTicketItem } from '@/types/ticket';

interface TicketQrDialogProps {
  tickets: MyTicketItem[];
  activeIndex: number | null;
  onIndexChange: React.Dispatch<React.SetStateAction<number | null>>;
}

export function TicketQrDialog({
  tickets,
  activeIndex,
  onIndexChange,
}: TicketQrDialogProps) {
  const activeTicket =
    activeIndex !== null ? (tickets[activeIndex] ?? null) : null;

  React.useEffect(() => {
    if (activeIndex === null || tickets.length <= 1) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') {
        onIndexChange((i) => (i !== null && i > 0 ? i - 1 : i));
      } else if (e.key === 'ArrowRight') {
        onIndexChange((i) =>
          i !== null && i < tickets.length - 1 ? i + 1 : i,
        );
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, tickets.length, onIndexChange]);

  return (
    <Dialog
      open={activeTicket !== null}
      onOpenChange={(open) => {
        if (!open) onIndexChange(null);
      }}
    >
      <DialogContent className="bg-white text-slate-900 sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-center text-slate-900">
            {activeIndex !== null
              ? `Vé ${activeIndex + 1} / ${tickets.length}`
              : 'Mã QR Check-in'}
          </DialogTitle>
        </DialogHeader>

        {activeTicket && activeIndex !== null ? (
          <div className="flex flex-col items-center gap-4 bg-white p-3 text-center">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <QRCodeSVG
                value={activeTicket.ticketCode}
                size={QR_DIALOG_SIZE}
              />
            </div>

            <div className="space-y-1.5">
              <Badge className="uppercase">
                {activeTicket.ticketTier?.name ?? 'Vé sự kiện'}
              </Badge>
              <p className="font-mono text-sm font-bold tracking-wider text-slate-900">
                {activeTicket.ticketCode}
              </p>
              <Badge
                variant="outline"
                className={TICKET_STATUS_DISPLAY[activeTicket.status].className}
              >
                {TICKET_STATUS_DISPLAY[activeTicket.status].label}
              </Badge>
            </div>

            {tickets.length > 1 ? (
              <div className="flex w-full items-center justify-between gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={activeIndex <= 0}
                  onClick={() => onIndexChange((i) => (i !== null ? i - 1 : 0))}
                  className="border-slate-300 text-slate-900 hover:bg-slate-100"
                >
                  <ChevronLeft className="size-4" />
                  Vé trước
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={activeIndex >= tickets.length - 1}
                  onClick={() =>
                    onIndexChange((i) =>
                      i !== null ? Math.min(tickets.length - 1, i + 1) : 0,
                    )
                  }
                  className="border-slate-300 text-slate-900 hover:bg-slate-100"
                >
                  Vé sau
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            ) : null}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
