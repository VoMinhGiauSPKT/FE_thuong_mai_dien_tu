'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BrandLogo } from '@/components/shared/brand-logo';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';

interface FooterGroup {
  id: string;
  title: string;
  links: readonly { href: string; label: string }[];
}

const FOOTER_GROUPS: readonly FooterGroup[] = [
  {
    id: 'explore',
    title: 'Khám phá',
    links: [
      { href: '/', label: 'Trang chủ' },
      { href: '/events', label: 'Tất cả sự kiện' },
      { href: '/events?sort=createdAt.desc', label: 'Sự kiện mới mở bán' },
    ],
  },
  {
    id: 'organizer',
    title: 'Dành cho Nhà tổ chức',
    links: [
      { href: '/profile/partner', label: 'Đăng ký làm Nhà tổ chức' },
      { href: '/organizer', label: 'Kênh Nhà tổ chức' },
      { href: '/staff/check-in', label: 'Cổng soát vé QR' },
    ],
  },
  {
    id: 'account',
    title: 'Tài khoản',
    links: [
      { href: '/profile', label: 'Hồ sơ cá nhân' },
      { href: '/profile/tickets', label: 'Vé của tôi' },
      { href: '/profile/orders', label: 'Lịch sử đơn hàng' },
    ],
  },
];

export function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith('/profile')) {
    return null;
  }

  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
        <div className="grid gap-8 md:grid-cols-12">
          {/* Cột thương hiệu */}
          <div className="space-y-3 md:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-bold tracking-tight text-foreground"
            >
              <BrandLogo className="h-11" />
              <span className="text-lg">
                DGT <span className="text-primary">Events</span>
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Nền tảng đặt vé sự kiện, workshop trực tuyến với thanh toán VietQR
              tự động và check-in mã QR nhanh chóng.
            </p>
          </div>

          {/* Desktop: 3 cột liên kết */}
          <div className="hidden gap-8 md:col-span-8 md:grid md:grid-cols-3">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.id} className="space-y-3">
                <h3 className="text-xs font-semibold tracking-wider text-foreground uppercase">
                  {group.title}
                </h3>
                <ul className="space-y-2.5">
                  {group.links.map((item) => (
                    <li key={item.href + item.label}>
                      <Link
                        href={item.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-primary"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Mobile: Accordion thu gọn */}
          <div className="md:hidden">
            <Accordion multiple className="divide-y divide-border">
              {FOOTER_GROUPS.map((group) => (
                <AccordionItem key={group.id} value={group.id}>
                  <AccordionTrigger className="py-3 text-sm font-semibold text-foreground hover:no-underline">
                    {group.title}
                  </AccordionTrigger>
                  <AccordionContent className="pb-3">
                    <ul className="space-y-2">
                      {group.links.map((item) => (
                        <li key={item.href + item.label}>
                          <Link
                            href={item.href}
                            className="block py-1 text-sm text-muted-foreground no-underline hover:text-primary"
                          >
                            {item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© 2026 DGT Events. Bảo lưu mọi quyền.</p>
          <p>Đặt vé sự kiện &amp; Workshop trực tuyến</p>
        </div>
      </div>
    </footer>
  );
}
