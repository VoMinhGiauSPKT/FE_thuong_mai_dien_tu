import { Mail, MapPin, Phone } from 'lucide-react';
import Link from 'next/link';
import { BrandLogo } from '@/components/shared/brand-logo';
import { Separator } from '@/components/ui/separator';

const CATEGORY_LINKS = [
  { href: '/events?category=am-nhac', label: 'Âm nhạc' },
  { href: '/events?category=san-khau', label: 'Sân khấu' },
  { href: '/events?category=workshop', label: 'Workshop' },
  { href: '/events?category=hoi-thao', label: 'Hội thảo' },
  { href: '/events?category=the-thao', label: 'Thể thao' },
  { href: '/events?category=giai-tri', label: 'Giải trí' },
] as const;

const CUSTOMER_LINKS = [
  { href: '#', label: 'Hướng dẫn mua vé' },
  { href: '#', label: 'Câu hỏi thường gặp' },
  { href: '#', label: 'Chính sách hoàn hủy vé' },
  { href: '#', label: 'Chính sách bảo mật' },
  { href: '#', label: 'Điều khoản sử dụng' },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-[#1D4E89] bg-[#0B2447] text-[#CBD5E1]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Cột 1 - Thương hiệu & Liên hệ */}
          <div className="space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-bold tracking-tight text-white transition-opacity hover:opacity-90"
            >
              <span className="flex aspect-square items-center justify-center rounded-lg bg-white p-1">
                <BrandLogo className="h-7" />
              </span>
              <span className="text-lg">
                DGT <span className="text-[#38BDF8]">Events</span>
              </span>
            </Link>

            <p className="text-sm leading-relaxed text-[#CBD5E1]/85">
              Nền tảng đặt vé sự kiện trực tuyến.
            </p>

            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href="tel:0932865702"
                  className="inline-flex items-center gap-2 transition-colors hover:text-white"
                >
                  <Phone className="size-4 shrink-0 text-[#38BDF8]/80" />
                  <span>0932 865 702</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:minhgiauvo13@gmail.com"
                  className="inline-flex items-center gap-2 transition-colors hover:text-white"
                >
                  <Mail className="size-4 shrink-0 text-[#38BDF8]/80" />
                  <span>minhgiauvo13@gmail.com</span>
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-[#38BDF8]/80" />
                <span>Số 1 Võ Văn Ngân, Trường Đại học Công nghệ Kỹ thuật, TP.HCM</span>
              </li>
            </ul>
          </div>

          {/* Cột 2 - Danh mục sự kiện */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white">
              Danh mục sự kiện
            </h3>
            <ul className="space-y-2.5 text-sm">
              {CATEGORY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột 3 - Dành cho khách hàng */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white">
              Dành cho khách hàng
            </h3>
            <ul className="space-y-2.5 text-sm">
              {CUSTOMER_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột 4 - Ban tổ chức */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white">Ban tổ chức</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/organizer"
                  className="transition-colors hover:text-white"
                >
                  Đăng ký mở bán sự kiện
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8 bg-[#1D4E89]" />

        {/* Tầng 2 - Bottom bar */}
        <div className="text-xs text-[#CBD5E1]/70">
          <p>
            © 2026 DGT Events. Sản phẩm phục vụ mục đích học tập &amp; đồ án môn
            học.
          </p>
        </div>
      </div>
    </footer>
  );
}
