import Link from 'next/link';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

export function PartnerApprovedCard() {
  return (
    <div className="flex flex-1 items-center justify-center py-6">
      <div className="w-full max-w-2xl rounded-xl border border-emerald-200 bg-emerald-50/70 p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
          <div className="space-y-3">
            <div className="space-y-1">
              <h1 className="font-semibold text-emerald-900">
                Tài khoản đã trở thành Nhà tổ chức
              </h1>
              <p className="text-sm text-emerald-800">
                Bạn vẫn có thể mua và quản lý vé như khách hàng bình thường,
                hoặc chuyển sang giao diện quản lý dành cho Nhà tổ chức bên
                dưới.
              </p>
            </div>
            <Link
              href="/organizer"
              className={buttonVariants({ className: 'gap-2' })}
            >
              Vào giao diện Nhà tổ chức
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
