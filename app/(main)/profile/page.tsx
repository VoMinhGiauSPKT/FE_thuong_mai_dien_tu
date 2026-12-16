import { ProfileInfoCard } from '@/components/profile/profile-info-card';
import { RoleGuard } from '@/components/guards/role-guard';

export default function ProfileInfoPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <ProfileInfoCard />
    </RoleGuard>
  );
}
