import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerVoucherDetailClient } from '@/components/organizer/vouchers/organizer-voucher-detail-client';
import { Skeleton } from '@/components/ui/skeleton';

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrganizerVoucherDetailClient voucherId={Number(id)} />;
}

export default function OrganizerVoucherDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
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
