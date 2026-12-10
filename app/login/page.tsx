import Link from 'next/link';
import { QrCode, ShieldCheck, Ticket } from 'lucide-react';
import { LoginForm } from '@/components/login-form';

export default function LoginPage() {
  return (
    <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <div className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Ticket className="size-4" />
            </div>
            EventHub
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-sm">
            <LoginForm />
          </div>
        </div>
      </div>

      <div className="relative hidden flex-col justify-between bg-zinc-950 p-10 text-zinc-50 lg:flex">
        <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
          <Ticket className="size-4" />
          Sàn TMĐT Vé Sự Kiện & Workshop
        </div>
        <div className="space-y-6">
          <h2 className="text-3xl leading-tight font-bold">
            Đặt vé nhanh chóng. Check-in an toàn với QR Code động.
          </h2>
          <div className="grid gap-4 text-sm text-zinc-300">
            <div className="flex items-start gap-3">
              <QrCode className="mt-0.5 size-5 shrink-0 text-emerald-400" />
              <p>
                Vé điện tử đổi mã TOTP tự động mỗi 30 giây kèm chữ ký số chống
                làm giả.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-sky-400" />
              <p>
                Phân quyền rõ ràng cho Khách hàng, Nhà tổ chức, Nhân viên cổng
                và Quản trị viên.
              </p>
            </div>
          </div>
        </div>
        <p className="text-xs text-zinc-500">EventHub · Chặng 1 MVP</p>
      </div>
    </div>
  );
}
