import Link from 'next/link';
import { CalendarCheck2, Sparkles, Ticket } from 'lucide-react';
import { RegisterForm } from '@/components/register-form';

export default function RegisterPage() {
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
            <RegisterForm />
          </div>
        </div>
      </div>

      <div className="relative hidden flex-col justify-between bg-zinc-950 p-10 text-zinc-50 lg:flex">
        <div className="flex items-center gap-2 text-sm font-medium text-zinc-400">
          <Sparkles className="size-4" />
          Chặng 1 · Xác thực & Phân quyền RBAC
        </div>
        <div className="space-y-4">
          <h2 className="text-3xl leading-tight font-bold">
            Trải nghiệm trọn vẹn 4 vai trò trên cùng một hệ thống.
          </h2>
          <div className="flex items-start gap-3 text-sm text-zinc-300">
            <CalendarCheck2 className="mt-0.5 size-5 shrink-0 text-emerald-400" />
            <p>
              Hãy tạo thử 3 tài khoản (ADMIN, ORGANIZER, CUSTOMER) để sẵn sàng
              bước sang Chặng 2: Tạo sự kiện & Kiểm duyệt!
            </p>
          </div>
        </div>
        <p className="text-xs text-zinc-500">EventHub · B2B2C Ticketing</p>
      </div>
    </div>
  );
}
