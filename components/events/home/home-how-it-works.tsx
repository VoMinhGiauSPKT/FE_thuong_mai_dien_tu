import { QrCode, ScanLine, Ticket } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const STEPS = [
  {
    step: '01',
    icon: Ticket,
    title: 'Chọn sự kiện & hạng vé',
    description:
      'Xem sơ đồ chỗ ngồi, chọn hạng vé phù hợp và áp dụng mã giảm giá nhanh chóng.',
  },
  {
    step: '02',
    icon: QrCode,
    title: 'Thanh toán VietQR tự động',
    description:
      'Quét mã chuyển khoản ngân hàng an toàn, hệ thống xác nhận giao dịch tức thì.',
  },
  {
    step: '03',
    icon: ScanLine,
    title: 'Nhận vé QR & check-in',
    description:
      'Vé điện tử lưu sẵn trong tài khoản, chỉ cần đưa mã QR khi đến cổng sự kiện.',
  },
] as const;

export function HomeHowItWorks() {
  return (
    <section aria-label="Quy trình đặt vé" className="space-y-5">
      <div className="space-y-1 text-center">
        <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
          Đặt vé chỉ với 3 bước đơn giản
        </h2>
        <p className="text-sm text-muted-foreground">
          Nhanh gọn từ lúc chọn chỗ đến khi quét mã vào cổng.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-5">
        {STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <Card key={item.step} className="h-full">
              <CardContent className="flex flex-col gap-3 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                    <Icon className="size-5" />
                  </div>
                  <span className="font-mono text-xs font-bold tracking-wider text-primary/70">
                    BƯỚC {item.step}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-base font-bold tracking-tight text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </section>
  );
}
