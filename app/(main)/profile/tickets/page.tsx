import { RoleGuard } from '@/components/guards/role-guard';
import { MyTicketsClient } from '@/components/profile/my-tickets-client';

export default function ProfileTicketsPage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <MyTicketsClient />
    </RoleGuard>
  );
}
