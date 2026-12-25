'use client';

import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { FallbackImage } from '@/components/shared/fallback-image';

interface HomePartnerCtaProps {
  isOrganizer: boolean;
  backgroundImageUrl?: string | null;
}

export function HomePartnerCta({
  isOrganizer,
  backgroundImageUrl,
}: HomePartnerCtaProps) {
  const targetHref = isOrganizer ? '/organizer' : '/profile/partner';

  return (
    <section
      aria-label="Trở thành đối tác của DGT Events"
      className="relative flex min-h-[260px] w-full items-center justify-center overflow-hidden bg-[#0F172A] sm:min-h-[320px]"
    >
      {backgroundImageUrl ? (
        <FallbackImage
          src={backgroundImageUrl}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
        />
      ) : null}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0F172A]/80 via-[#1E1B4B]/75 to-[#0F172A]/90" />

      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 py-12 text-center sm:px-6 sm:py-16">
        <h2 className="text-2xl leading-tight font-bold tracking-tight sm:text-4xl lg:text-[42px]">
          <span className="text-[#FBBF24]">Trở Thành Đối Tác</span>{' '}
          <span className="text-white">Của Chúng Tôi</span>
        </h2>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
          Tiếp cận tối đa khách hàng tiềm năng, tăng doanh thu và nâng tầm sự
          kiện của bạn với DGT Events!
        </p>

        <Link
          href={targetHref}
          className="mt-6 inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#4F46E5] to-[#6366F1] px-7 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 transition-all hover:from-[#4338CA] hover:to-[#4F46E5] hover:shadow-xl sm:h-12 sm:px-8 sm:text-base"
        >
          <span>{isOrganizer ? 'Vào Kênh Nhà Tổ Chức' : 'Tham Gia Ngay'}</span>
          <ChevronRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
