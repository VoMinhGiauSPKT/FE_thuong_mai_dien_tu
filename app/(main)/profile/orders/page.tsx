import { RoleGuard } from '@/components/guards/role-guard';
import { MyOrdersClient } from '@/components/profile/orders/my-orders-client';

export default function ProfileOrdersPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <MyOrdersClient />
    </RoleGuard>
  );
}
