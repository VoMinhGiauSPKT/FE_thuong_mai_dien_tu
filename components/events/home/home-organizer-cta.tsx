'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { buttonVariants } from '@/components/ui/button';
import { useAuthStore } from '@/stores/auth.store';

export function HomeOrganizerCta() {
  const userRole = useAuthStore((state) => state.user?.role);
  const targetHref =
    userRole === 'ORGANIZER' ? '/organizer/events/create' : '/profile/partner';

  return (
    <section
      aria-label="Dành cho nhà tổ chức sự kiện"
      className="relative overflow-hidden rounded-2xl border border-[#1D63BD] bg-gradient-to-r from-[#0B2E63] via-[#0B4A99] to-[#0077E6] px-6 py-8 text-white shadow-sm sm:px-10 sm:py-10"
    >
      <div className="pointer-events-none absolute -top-20 -right-12 size-56 rounded-full bg-[#38BDF8]/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 left-1/3 size-56 rounded-full bg-[#FF7A3D]/20 blur-3xl" />

      <div className="relative flex flex-col items-start justify-between gap-5 md:flex-row md:items-center">
        <div className="max-w-2xl space-y-1.5">
          <h2 className="text-xl leading-tight font-bold tracking-tight sm:text-2xl lg:text-3xl">
            Bạn đang tổ chức sự kiện? Mở bán vé ngay trên DGT Events
          </h2>
          <p className="text-sm text-[#CBD5E1] sm:text-base">
            Tạo trang bán vé, theo dõi doanh thu và check-in QR tự động chỉ
            trong vài phút.
          </p>
        </div>

        <Link
          href={targetHref}
          className={buttonVariants({
            size: 'lg',
            className:
              'h-11 shrink-0 bg-cta px-6 text-sm font-semibold text-cta-foreground shadow-sm hover:bg-cta-hover',
          })}
        >
          Tạo sự kiện ngay
          <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
