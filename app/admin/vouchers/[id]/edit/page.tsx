import { Suspense } from 'react';
import { AdminVoucherEditClient } from '@/components/admin/vouchers/admin-voucher-edit-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminVoucherEditClient voucherId={Number(id)} />;
}

export default function AdminVoucherEditPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-3xl space-y-5">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        }
      >
        <Loader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
