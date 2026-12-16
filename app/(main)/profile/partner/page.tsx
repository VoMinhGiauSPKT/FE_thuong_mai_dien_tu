import { PartnerStatusView } from '@/components/profile/partner/partner-status-view';
import { RoleGuard } from '@/components/guards/role-guard';

export default function ProfilePartnerPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <PartnerStatusView />
    </RoleGuard>
  );
}
