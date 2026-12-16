import { Clock3, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export type OrganizerTabStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export function PendingStatusBadge() {
  return (
    <Badge
      variant="outline"
      className="border-amber-200 bg-amber-50 text-amber-700"
    >
      <Clock3 className="size-3" />
      Chờ duyệt
    </Badge>
  );
}

export function RejectedStatusBadge() {
  return (
    <Badge variant="destructive">
      <XCircle className="size-3" />
      Đã từ chối
    </Badge>
  );
}
