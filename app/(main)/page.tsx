import { Suspense } from 'react';
import { HomePageFallbackSkeleton } from '@/components/events/home/home-skeletons';
import { HomeShowcase } from '@/components/events/home-showcase';
import { RoleGuard } from '@/components/guards/role-guard';

export default function HomePage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
      <Suspense fallback={<HomePageFallbackSkeleton />}>
        <HomeShowcase />
      </Suspense>
    </RoleGuard>
  );
}
