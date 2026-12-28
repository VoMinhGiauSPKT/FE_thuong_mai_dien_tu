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
      className="relative flex min-h-[240px] w-full items-center justify-center overflow-hidden bg-[#2E1065] sm:min-h-[300px]"
    >
      {backgroundImageUrl ? (
        <FallbackImage
          src={backgroundImageUrl}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        />
      ) : null}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#2E1065]/90 via-[#5B21B6]/80 to-[#1E1038]/95" />

      <div className="relative mx-auto flex max-w-2xl flex-col items-center px-4 py-12 text-center sm:px-6 sm:py-16">
        <h2 className="text-2xl leading-tight font-bold tracking-tight text-white sm:text-4xl">
          Trở thành đối tác DGT Events
        </h2>

        <p className="mt-2.5 max-w-lg text-sm text-purple-100/90 sm:text-base">
          Mở bán vé nhanh và tiếp cận khách hàng trên DGT Events.
        </p>

        <Link
          href={targetHref}
          className={buttonVariants({
            variant: 'secondary',
            size: 'lg',
            className:
              'mt-6 h-11 rounded-full bg-white px-8 text-sm font-semibold text-primary hover:bg-purple-50 sm:text-base',
          })}
        >
          {isOrganizer ? 'Vào giao diện tổ chức' : 'Tham gia ngay'}
        </Link>
      </div>
    </section>
  );
}
