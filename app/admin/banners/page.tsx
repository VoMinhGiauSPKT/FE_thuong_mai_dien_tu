import { Suspense } from 'react';
import { AdminBannersClient } from '@/components/admin/banners/admin-banners-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminBannersPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <AdminBannersClient />
      </Suspense>
    </RoleGuard>
  );
}
