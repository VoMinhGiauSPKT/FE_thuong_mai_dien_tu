import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrandLogo } from '@/components/shared/brand-logo';
import { FallbackImage } from '@/components/shared/fallback-image';
import { DEFAULT_PLACEHOLDER_IMAGE } from '@/lib/image';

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
      <div className="relative hidden bg-muted lg:block">
        <FallbackImage
          src={DEFAULT_PLACEHOLDER_IMAGE}
          alt="DGT Events"
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
        />
      </div>
    </div>
  );
}
