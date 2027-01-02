import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerBannerDetailClient } from '@/components/organizer/banners/organizer-banner-detail-client';
import { Skeleton } from '@/components/ui/skeleton';

async function OrganizerBannerDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <OrganizerBannerDetailClient bookingId={Number(id)} />;
}

export default function OrganizerBannerDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-xl" />}>
        <OrganizerBannerDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
