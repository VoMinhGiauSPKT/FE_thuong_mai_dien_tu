'use client';

import { Ticket } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { SeatMapCard } from '@/components/shared/seat-map-card';
import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SessionExpiredError } from '@/lib/api';
import { formatCurrencyVnd } from '@/lib/format';
import { ticketsService } from '@/services/tickets.service';
import type { TicketTier } from '@/types/ticket';

export function AdminTicketsTab({ eventId }: { eventId: number }) {
  const [loading, setLoading] = React.useState(true);
  const [seatMapUrl, setSeatMapUrl] = React.useState<string | null>(null);
  const [ticketTiers, setTicketTiers] = React.useState<TicketTier[]>([]);

  React.useEffect(() => {
    let ignore = false;

    async function loadTickets() {
      setLoading(true);
      try {
        const res = await ticketsService.getAdminEventTickets(eventId);
        if (!ignore) {
          setSeatMapUrl(res.seatMapUrl);
          setTicketTiers(res.ticketTiers);
        }
      } catch (err) {
        if (ignore || err instanceof SessionExpiredError) return;
        toast.error(
          err instanceof Error
            ? err.message
            : 'Không thể tải thông tin vùng vé và sơ đồ',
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

  if (loading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-64 w-full rounded-xl lg:col-span-2" />
        <Skeleton className="h-60 w-full rounded-xl" />
      </div>
    );
  }

  const totalCapacity = ticketTiers.reduce(
    (sum, item) => sum + item.totalQuantity,
    0,
  );

  return (
    <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
      <div className="min-w-0 lg:col-span-2">
        <Card>
          <CardHeader className="border-b">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>Danh sách vùng vé</CardTitle>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary">{ticketTiers.length} vùng</Badge>
                <Badge variant="outline">Tổng {totalCapacity} chỗ</Badge>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {ticketTiers.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border bg-muted/20 px-4 py-12 text-center">
                <Ticket className="size-8 text-muted-foreground/70" />
                <p className="text-sm font-medium">Chưa có vùng vé nào</p>
                <p className="max-w-md text-xs text-muted-foreground">
                  Nhà tổ chức chưa thiết lập vùng vé cho sự kiện này.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Tên vùng</TableHead>
                      <TableHead className="text-right">Giá</TableHead>
                      <TableHead className="text-right">Số lượng</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ticketTiers.map((tier) => (
                      <TableRow key={tier.id}>
                        <TableCell className="font-medium">
                          {tier.name}
                        </TableCell>
                        <TableCell className="text-right font-medium">
                          {formatCurrencyVnd(tier.price)}
                        </TableCell>
                        <TableCell className="text-right">
                          <span>{tier.totalQuantity}</span>
                          {tier.soldQuantity > 0 ? (
                            <span className="ml-1.5 text-xs text-muted-foreground">
                              (đã bán {tier.soldQuantity})
                            </span>
                          ) : null}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <SeatMapCard
          imageUrl={seatMapUrl}
          title="Ảnh sơ đồ vùng"
          ticketTiers={ticketTiers}
          emptyText="Sự kiện chưa có ảnh sơ đồ vùng"
        />
      </div>
    </div>
  );
}
