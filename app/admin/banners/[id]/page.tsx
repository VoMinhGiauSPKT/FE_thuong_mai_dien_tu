import { Suspense } from 'react';
import { AdminBannerDetailClient } from '@/components/admin/banners/admin-banner-detail-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function AdminBannerDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminBannerDetailClient bookingId={Number(id)} />;
}

export default function AdminBannerDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense fallback={<Skeleton className="h-72 w-full rounded-xl" />}>
        <AdminBannerDetailLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
