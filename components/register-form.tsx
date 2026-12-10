'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/stores/auth.store';
import type { UserRole } from '@/types/auth';

export function RegisterForm({
  className,
  ...props
}: React.ComponentProps<'form'>) {
  const router = useRouter();
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('CUSTOMER');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    try {
      const createdUser = await register({
        fullName,
        email,
        phone: phone.trim() || undefined,
        password,
        role,
      });
      setSuccessMessage(
        `Đăng ký thành công tài khoản ${createdUser.email} (${createdUser.role})! Đang chuyển sang trang đăng nhập...`,
      );
      setTimeout(() => {
        router.push('/login');
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng ký thất bại');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('flex flex-col gap-6', className)}
      {...props}
    >
      <FieldGroup>
        <div className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-2xl font-bold">Tạo tài khoản mới</h1>
          <p className="text-sm text-balance text-muted-foreground">
            Đăng ký tài khoản để trải nghiệm đặt vé hoặc tổ chức sự kiện
          </p>
        </div>

        {error && <FieldError>{error}</FieldError>}
        {successMessage && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            {successMessage}
          </div>
        )}

        <Field>
          <FieldLabel htmlFor="fullName">Họ và tên</FieldLabel>
          <Input
            id="fullName"
            type="text"
            placeholder="Nguyễn Minh Anh"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            type="email"
            placeholder="ban@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="phone">Số điện thoại (tuỳ chọn)</FieldLabel>
          <Input
            id="phone"
            type="tel"
            placeholder="0901234567"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="password">Mật khẩu (tối thiểu 6 ký tự)</FieldLabel>
          <Input
            id="password"
            type="password"
            minLength={6}
            placeholder="••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </Field>

        <Field>
          <FieldLabel htmlFor="role">Vai trò (mở để test Chặng 1)</FieldLabel>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="h-9 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <option value="CUSTOMER">CUSTOMER (Khách mua vé)</option>
            <option value="ORGANIZER">ORGANIZER (Nhà tổ chức sự kiện)</option>
            <option value="ADMIN">ADMIN (Quản trị viên sàn)</option>
            <option value="STAFF">STAFF (Nhân viên check-in)</option>
          </select>
        </Field>

        <Field>
          <Button type="submit" disabled={isLoading} className="h-10 w-full">
            {isLoading ? 'Đang đăng ký...' : 'Đăng ký tài khoản'}
          </Button>
          <FieldDescription className="text-center">
            Đã có tài khoản?{' '}
            <Link href="/login" className="underline underline-offset-4">
              Đăng nhập
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}
