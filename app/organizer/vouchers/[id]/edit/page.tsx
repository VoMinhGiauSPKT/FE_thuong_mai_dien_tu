import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { OrganizerVoucherEditClient } from '@/components/organizer/vouchers/organizer-voucher-edit-client';
import { Skeleton } from '@/components/ui/skeleton';

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrganizerVoucherEditClient voucherId={Number(id)} />;
}

export default function OrganizerVoucherEditPage(props: {
  params: Promise<{ id: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['ORGANIZER']}>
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
