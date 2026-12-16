import { Clock } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import type { AuthUser } from '@/types/auth';

export function PartnerPendingCard({ user }: { user: AuthUser | null }) {
  return (
    <div className="max-w-2xl space-y-6 rounded-xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <Clock className="size-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold">
              Đơn đăng ký Nhà tổ chức đang chờ duyệt
            </h1>
            <p className="text-sm text-muted-foreground">
              Quản trị viên sẽ kiểm tra thông tin liên hệ và phê duyệt sớm
              nhất.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 rounded-lg bg-muted/40 p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="text-xs text-muted-foreground">Đơn vị tổ chức</p>
          <p className="font-medium">{user?.organizationName}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Số điện thoại</p>
          <p className="font-medium">{user?.phone || 'Chưa cập nhật'}</p>
        </div>
        <div className="sm:col-span-2">
          <p className="text-xs text-muted-foreground">
            Mô tả / Fanpage / Website
          </p>
          <Textarea
            readOnly
            value={user?.organizationBio || 'Không có mô tả thêm'}
            rows={4}
            aria-label="Mô tả / Fanpage / Website"
            className="mt-1.5 [field-sizing:fixed] min-h-24 max-h-56 resize-y overflow-y-auto bg-background/60"
          />
        </div>
      </div>
    </div>
  );
}
