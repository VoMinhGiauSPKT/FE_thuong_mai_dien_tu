import { RoleGuard } from '@/components/role-guard';

export default function HomePage() {
  return (
    <RoleGuard allowedRoles={['CUSTOMER']} allowGuest>
      <>hamepage</>
    </RoleGuard>
  );
}
