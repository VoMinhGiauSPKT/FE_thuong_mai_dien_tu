import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerBannersClient } from '@/components/organizer/banners/organizer-banners-client';
import { Skeleton } from '@/components/ui/skeleton';

export default function OrganizerBannersPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <OrganizerBannersClient />
      </Suspense>
    </RoleGuard>
  );
}
