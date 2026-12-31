import { RoleGuard } from '@/components/guards/role-guard';
import { PartnerStatusView } from '@/components/profile/partner/partner-status-view';

export default function ProfilePartnerPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <PartnerStatusView />
    </RoleGuard>
  );
}
