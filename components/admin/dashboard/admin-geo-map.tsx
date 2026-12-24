'use client';

import { MapPin, X } from 'lucide-react';
import dynamic from 'next/dynamic';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrencyVnd } from '@/lib/format';
import type { GeoCityMetric } from '@/types/dashboard';

const AdminGeoMapInner = dynamic(
  () =>
    import('./admin-geo-map-inner').then((mod) => ({
      default: mod.AdminGeoMapInner,
    })),
  {
    ssr: false,
    loading: () => <Skeleton className="h-80 w-full rounded-lg" />,
  },
);

interface AdminGeoMapProps {
  data: GeoCityMetric[];
  selectedCity: string | null;
  onSelectCity: (city: string | null) => void;
}

export function AdminGeoMap({
  data,
  selectedCity,
  onSelectCity,
}: AdminGeoMapProps) {
  return (
    <Card>
      <CardHeader className="border-b">
        <CardTitle className="flex items-center gap-2 text-base">
          <MapPin className="size-4 text-primary" />
          Bản đồ đơn hàng &amp; doanh thu theo Thành phố (Geo-map)
        </CardTitle>
        <CardDescription>
          Di chuột xem chỉ số đa chiều, bấm vòng tròn hoặc nhãn thành phố để
          Cross-filter toàn Dashboard.
        </CardDescription>
        {selectedCity ? (
          <CardAction>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => onSelectCity(null)}
              className="gap-1"
            >
              {selectedCity}
              <X className="size-3" />
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-3 pt-4">
        {data.length === 0 ? (
          <p className="py-24 text-center text-xs text-muted-foreground">
            Chưa có dữ liệu đơn hàng theo địa lý trong khoảng thời gian này.
          </p>
        ) : (
          <>
            <AdminGeoMapInner
              data={data}
              selectedCity={selectedCity}
              onSelectCity={onSelectCity}
            />

            <div className="flex flex-wrap gap-2">
              {data.map((item) => {
                const isActive = selectedCity === item.city;
                return (
                  <button
                    key={item.city}
                    type="button"
                    onClick={() => onSelectCity(isActive ? null : item.city)}
                    className="transition-opacity hover:opacity-90"
                  >
                    <Badge
                      variant={isActive ? 'default' : 'outline'}
                      className={
                        isActive
                          ? 'bg-cta text-cta-foreground border-cta'
                          : 'cursor-pointer gap-1.5 py-1'
                      }
                    >
                      <span>{item.city}</span>
                      <span className="opacity-75">•</span>
                      <span className="tabular-nums">
                        {formatCurrencyVnd(item.revenue)}
                      </span>
                      <span className="opacity-75">({item.paidOrdersCount} đơn)</span>
                    </Badge>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
