import { Suspense } from 'react';
import { AdminComplaintDetailClient } from '@/components/admin/complaints/admin-complaint-detail-client';
import { RoleGuard } from '@/components/guards/role-guard';
import { Skeleton } from '@/components/ui/skeleton';

async function AdminComplaintDetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const parsedId = Number(id);
  const rawMode = Array.isArray(query.mode) ? query.mode[0] : query.mode;
  const mode = rawMode === 'resolve' ? 'resolve' : 'detail';

  return (
    <AdminComplaintDetailClient
      key={`${parsedId}-${mode}`}
      complaintId={parsedId}
      mode={mode}
    />
  );
}

export default function AdminComplaintDetailPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ mode?: string | string[] }>;
}) {
  return (
    <RoleGuard allowedRoles={['ADMIN']}>
      <Suspense
        fallback={
          <div className="space-y-5">
            <Skeleton className="h-9 w-48" />
            <div className="grid gap-6 xl:grid-cols-12">
              <Skeleton className="h-80 w-full rounded-xl xl:col-span-7" />
              <Skeleton className="h-80 w-full rounded-xl xl:col-span-5" />
            </div>
          </div>
        }
      >
        <AdminComplaintDetailLoader
          params={props.params}
          searchParams={props.searchParams}
        />
      </Suspense>
    </RoleGuard>
  );
}
