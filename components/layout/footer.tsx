'use client';

import Link from 'next/link';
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
      { href: '/events?sort=createdAt.desc', label: 'Mới mở bán' },
    ],
  },
  {
    id: 'organizer',
    title: 'Nhà tổ chức',
    links: [
      { href: '/profile/partner', label: 'Đăng ký đối tác' },
      { href: '/organizer', label: 'Kênh tổ chức' },
      { href: '/staff/check-in', label: 'Cổng soát vé' },
    ],
  },
  {
    id: 'account',
    title: 'Tài khoản',
    links: [
      { href: '/profile', label: 'Hồ sơ' },
      { href: '/profile/tickets', label: 'Vé của tôi' },
      { href: '/profile/orders', label: 'Đơn hàng' },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-purple-900/40 bg-[#2E1065] text-purple-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:py-12">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="space-y-3 md:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-bold tracking-tight text-white"
            >
              <span className="flex items-center justify-center rounded-lg bg-white px-2 py-1">
                <BrandLogo className="h-9" />
              </span>
              <span className="text-lg">
                DGT <span className="text-purple-200">Events</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm text-purple-200/85">
              Đặt vé sự kiện trực tuyến &amp; check-in QR.
            </p>
          </div>

          <div className="hidden gap-8 md:col-span-8 md:grid md:grid-cols-3">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.id} className="space-y-3">
                <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                  {group.title}
                </h3>
                <ul className="space-y-2.5">
                  {group.links.map((item) => (
                    <li key={item.href + item.label}>
                      <Link
                        href={item.href}
                        className="text-sm text-purple-200/85 transition-colors hover:text-white"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="md:hidden">
            <Accordion multiple className="divide-y divide-white/15">
              {FOOTER_GROUPS.map((group) => (
                <AccordionItem key={group.id} value={group.id}>
                  <AccordionTrigger className="py-3 text-sm font-semibold text-white hover:no-underline">
                    {group.title}
                  </AccordionTrigger>
                  <AccordionContent className="pb-3">
                    <ul className="space-y-2">
                      {group.links.map((item) => (
                        <li key={item.href + item.label}>
                          <Link
                            href={item.href}
                            className="block py-1 text-sm text-purple-200/85 no-underline hover:text-white"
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

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/15 pt-6 text-xs text-purple-200/75 sm:flex-row">
          <p>© 2026 DGT Events.</p>
          <p>Đặt vé sự kiện &amp; Workshop</p>
        </div>
      </div>
    </footer>
  );
}
