import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerVoucherCreateClient } from '@/components/organizer/vouchers/organizer-voucher-create-client';

export default function OrganizerVoucherCreatePage() {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
      <OrganizerVoucherCreateClient />
    </RoleGuard>
  );
}
