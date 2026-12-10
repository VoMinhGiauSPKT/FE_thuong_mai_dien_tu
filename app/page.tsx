import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { HomeAuthStatus } from '@/components/home-auth-status';
import { Badge } from '@/components/ui/badge';

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-12">
      {/* Hero */}
      <section className="rounded-2xl bg-zinc-950 px-6 py-10 text-zinc-50 sm:px-10 sm:py-14">
        <div className="max-w-2xl space-y-4">
          <Badge variant="secondary">Chặng 1 · Xác thực & Phân quyền</Badge>
          <h1 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
            Sàn Đặt Vé Sự Kiện, Workshop &amp; Check-in QR Động
          </h1>
          <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
            Khám phá các đêm nhạc, hội thảo công nghệ và sự kiện nổi bật. Chọn
            chỗ ngồi trực quan và nhận vé điện tử bảo mật ngay sau khi thanh
            toán.
          </p>
        </div>
      </section>

      {/* Trạng thái phiên đăng nhập hiện tại */}
      <section aria-label="Trạng thái tài khoản">
        <HomeAuthStatus />
      </section>

      {/* Khu vực Sự kiện (sẽ nạp dữ liệu thật từ MySQL ở Chặng 2) */}
      <section id="events" className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
              Sự kiện nổi bật
            </h2>
            <p className="text-sm text-muted-foreground">
              Danh sách sự kiện thật từ bảng <code>events</code> sẽ được kết nối
              ở Chặng 2.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: 'Tech & Music Night 2026',
              category: 'Concert',
              city: 'TP. Hồ Chí Minh',
              date: 'Sắp mở bán (Chặng 2)',
            },
            {
              title: 'NestJS & Next.js Workshop',
              category: 'Workshop',
              city: 'Hà Nội',
              date: 'Sắp mở bán (Chặng 2)',
            },
            {
              title: 'Indie Acoustic Live Show',
              category: 'Live Music',
              city: 'Đà Nẵng',
              date: 'Sắp mở bán (Chặng 2)',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5"
            >
              <div className="space-y-2">
                <Badge variant="outline">{item.category}</Badge>
                <h3 className="font-semibold text-card-foreground">
                  {item.title}
                </h3>
              </div>
              <div className="space-y-1.5 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5">
                  <MapPin className="size-3.5" />
                  {item.city}
                </p>
                <p className="flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" />
                  {item.date}
                </p>
                <p className="flex items-center gap-1.5 pt-1 font-medium text-foreground">
                  <Ticket className="size-3.5" />
                  Sẵn sàng mở đặt vé ở Chặng 2–4
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
