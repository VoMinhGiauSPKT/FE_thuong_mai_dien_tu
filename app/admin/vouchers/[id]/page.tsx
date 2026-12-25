import { Suspense } from 'react';
import { AdminVoucherDetailClient } from '@/components/admin/vouchers/admin-voucher-detail-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminVoucherDetailClient voucherId={Number(id)} />;
}

export default function AdminVoucherDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-5xl space-y-5">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        }
      >
        <Loader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
