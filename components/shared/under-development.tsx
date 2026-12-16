'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export function UnderDevelopment() {
  const router = useRouter();

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <p className="text-lg font-medium text-muted-foreground">
        Đang phát triển
      </p>
      <Button variant="outline" onClick={() => router.back()}>
        Quay lại
      </Button>
    </div>
  );
}
