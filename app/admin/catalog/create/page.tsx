import { CategoryForm } from '@/components/admin/catalog/category-form';
import { RoleGuard } from '@/components/guards/role-guard';

export default function AdminCatalogCreatePage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <CategoryForm />
    </RoleGuard>
  );
}
