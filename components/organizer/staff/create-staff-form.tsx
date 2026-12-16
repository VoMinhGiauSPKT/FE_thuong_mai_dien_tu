'use client';

import { Loader2, UserPlus } from 'lucide-react';
import * as React from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { SessionExpiredError } from '@/lib/api';
import { usersService } from '@/services/users.service';

export function CreateStaffForm({ onCreated }: { onCreated: () => void }) {
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);

    try {
      await usersService.createStaff({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim() || undefined,
        password,
      });
      toast.success('Đăng ký tài khoản nhân viên thành công');
      setFullName('');
      setEmail('');
      setPhone('');
      setPassword('');
      onCreated();
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error
          ? err.message
          : 'Không thể tạo tài khoản nhân viên',
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-lg rounded-xl border border-border bg-card p-6">
      <div className="mb-6 space-y-1">
        <h2 className="text-lg font-semibold">Đăng ký tài khoản nhân viên</h2>
        <p className="text-sm text-muted-foreground">
          Tạo tài khoản nhân viên để hỗ trợ check-in và vận hành sự kiện của tổ
          chức.
        </p>
      </div>

      <form onSubmit={(event) => void handleSubmit(event)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="staff-fullName">Họ và tên</FieldLabel>
            <Input
              id="staff-fullName"
              type="text"
              placeholder="Nguyễn Văn B"
              value={fullName}
              disabled={submitting}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="staff-email">Email</FieldLabel>
            <Input
              id="staff-email"
              type="email"
              placeholder="staff@example.com"
              value={email}
              disabled={submitting}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="staff-phone">Số điện thoại</FieldLabel>
            <Input
              id="staff-phone"
              type="tel"
              placeholder="0901234567"
              value={phone}
              disabled={submitting}
              onChange={(event) => setPhone(event.target.value)}
            />
            <FieldDescription>
              Không bắt buộc, dùng để liên hệ khi check-in sự kiện.
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="staff-password">Mật khẩu</FieldLabel>
            <Input
              id="staff-password"
              type="password"
              placeholder="Tối thiểu 6 ký tự"
              minLength={6}
              value={password}
              disabled={submitting}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </Field>

          <Field>
            <Button type="submit" disabled={submitting} className="w-fit gap-2">
              {submitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <UserPlus className="size-4" />
              )}
              {submitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản nhân viên'}
            </Button>
          </Field>
        </FieldGroup>
      </form>
    </div>
  );
}
