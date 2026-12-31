import { cn } from 'cn';
import Image from 'next/image';

interface BrandLogoProps {
  className?: string;
  priority?: boolean;
}

export function BrandLogo({ className, priority = false }: BrandLogoProps) {
  return (
    <Image
      src="/logo.png"
      alt="DGT Events"
      width={512}
      height={512}
      priority={priority}
      className={cn('aspect-square h-9 w-auto shrink-0 object-contain', className)}
    />
  );
}
