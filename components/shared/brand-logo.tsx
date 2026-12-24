import Image from 'next/image';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  className?: string;
  priority?: boolean;
}

export function BrandLogo({ className, priority = false }: BrandLogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="DGT Events"
      width={718}
      height={866}
      priority={priority}
      className={cn('h-9 w-auto shrink-0 object-contain', className)}
    />
  );
}
