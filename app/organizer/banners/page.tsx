import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerBannersClient } from '@/components/organizer/banners/organizer-banners-client';

export default function OrganizerBannersPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <OrganizerBannersClient />
    </RoleGuard>
  );
}
