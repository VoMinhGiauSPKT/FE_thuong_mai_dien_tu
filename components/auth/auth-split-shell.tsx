import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandLogo } from '@/components/shared/brand-logo';
import { FallbackImage } from '@/components/shared/fallback-image';

export function AuthSplitShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link
            href="/"
            className="flex items-center gap-2 font-bold tracking-tight"
          >
            <BrandLogo priority className="h-9" />
            <span>
              DGT <span className="text-primary">Events</span>
            </span>
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">{children}</div>
        </div>
      </div>
      <div className="relative hidden items-center justify-center overflow-hidden bg-[#0a1b39] lg:flex">
        {/* Nền mờ tự nhiên lấp phần viền dư trên mọi màn hình rộng/hẹp */}
        <FallbackImage
          src="/auth-banner.jpg?v=2"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl"
        />
        {/* Ảnh chính hiển thị đủ 100% logo, tiêu đề và minh họa */}
        <FallbackImage
          src="/auth-banner.jpg?v=2"
          alt="DGT Events - Kết nối, Khám phá, Trải nghiệm sự kiện & workshop"
          className="relative z-10 h-full max-h-svh w-full object-contain object-center"
        />
      </div>
    </div>
  );
}
