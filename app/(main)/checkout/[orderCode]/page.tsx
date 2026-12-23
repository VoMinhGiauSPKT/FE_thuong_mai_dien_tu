import { Suspense } from 'react';
import { RoleGuard } from '@/components/guards/role-guard';
import { CheckoutClient } from '@/components/orders/checkout-client';
import { Skeleton } from '@/components/ui/skeleton';

async function CheckoutLoader({
  params,
}: {
  params: Promise<{ orderCode: string }>;
}) {
  const { orderCode } = await params;
  return <CheckoutClient orderCode={orderCode} />;
}

export default function CheckoutPage(props: {
  params: Promise<{ orderCode: string }>;
}) {
  return (
    <RoleGuard allowedRoles={['CUSTOMER', 'ORGANIZER']}>
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-8 sm:px-6">
            <Skeleton className="h-10 w-48" />
            <div className="grid gap-6 lg:grid-cols-3">
              <Skeleton className="h-72 rounded-xl lg:col-span-2" />
              <Skeleton className="h-64 rounded-xl" />
            </div>
          </div>
        }
      >
        <CheckoutLoader params={props.params} />
      </Suspense>
    </RoleGuard>
  );
}
