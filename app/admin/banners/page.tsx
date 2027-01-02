import { RoleGuard } from '@/components/guards/role-guard';
import { AdminBannersClient } from '@/components/admin/banners/admin-banners-client';

export default function AdminBannersPage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <AdminBannersClient />
    </RoleGuard>
  );
}
