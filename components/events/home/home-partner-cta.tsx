'use client';

import Link from 'next/link';
import { FallbackImage } from '@/components/shared/fallback-image';
import { buttonVariants } from '@/components/ui/button';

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
      className="relative flex min-h-[240px] w-full items-center justify-center overflow-hidden bg-[#0B4A99] sm:min-h-[300px]"
    >
      {backgroundImageUrl ? (
        <FallbackImage
          src={backgroundImageUrl}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
      ) : null}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#0B2E63]/95 via-[#0B4A99]/85 to-[#0077E6]/90" />
      <div className="pointer-events-none absolute -bottom-24 -left-20 size-72 rounded-full bg-[#FF7A3D]/25 blur-3xl" />
      <div className="pointer-events-none absolute -top-20 -right-16 size-72 rounded-full bg-[#38BDF8]/25 blur-3xl" />

      <div className="relative mx-auto flex max-w-2xl flex-col items-center px-4 py-12 text-center sm:px-6 sm:py-16">
        <h2 className="text-2xl leading-tight font-bold tracking-tight text-white sm:text-4xl">
          Trở thành đối tác DGT Events
        </h2>

        <p className="mt-2.5 max-w-lg text-sm text-[#CBD5E1] sm:text-base">
          Mở bán vé nhanh và tiếp cận khách hàng trên DGT Events.
        </p>

        <Link
          href={targetHref}
          className={buttonVariants({
            size: 'lg',
            className:
              'mt-6 h-11 rounded-full bg-cta px-8 text-sm font-semibold text-cta-foreground hover:bg-cta-hover sm:text-base',
          })}
        >
          {isOrganizer ? 'Vào giao diện tổ chức' : 'Tham gia ngay'}
        </Link>
      </div>
    </section>
  );
}
