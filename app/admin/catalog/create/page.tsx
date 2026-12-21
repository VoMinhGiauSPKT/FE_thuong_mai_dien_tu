import { RoleGuard } from '@/components/guards/role-guard';
import { CategoryForm } from '@/components/admin/catalog/category-form';

export default function AdminCatalogCreatePage() {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <CategoryForm />
    </RoleGuard>
  );
}
