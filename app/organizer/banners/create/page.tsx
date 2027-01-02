import { RoleGuard } from '@/components/guards/role-guard';
import { CreateBannerBookingClient } from '@/components/organizer/banners/create-banner-booking-client';

export default function CreateOrganizerBannerPage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <CreateBannerBookingClient />
    </RoleGuard>
  );
}
