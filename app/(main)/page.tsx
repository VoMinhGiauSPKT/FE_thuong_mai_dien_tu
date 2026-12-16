import { RoleGuard } from '@/components/guards/role-guard';

export default function HomePage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']} allowGuest>
      <>hamepage</>
    </RoleGuard>
  );
}
