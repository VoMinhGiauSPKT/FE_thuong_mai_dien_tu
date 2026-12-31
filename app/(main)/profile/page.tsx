import { RoleGuard } from '@/components/guards/role-guard';
import { ProfileInfoCard } from '@/components/profile/profile-info-card';

export default function ProfileInfoPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <ProfileInfoCard />
    </RoleGuard>
  );
}
