'use client';

import { useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { SessionExpiredError } from '@/lib/api';
import { MAX_ORGANIZATION_BIO_WORDS } from '@/lib/constants';
import { countWords } from '@/lib/string';
import { usersService } from '@/services/users.service';
import type { AuthUser } from '@/types/auth';

interface PartnerApplyFormProps {
  user: AuthUser | null;
  onSubmitted: (updatedUser: AuthUser) => void;
}

export function PartnerApplyForm({ user, onSubmitted }: PartnerApplyFormProps) {
  const [organizationName, setOrganizationName] = useState(
    user?.organizationName ?? '',
  );
  const [organizationBio, setOrganizationBio] = useState(
    user?.organizationBio ?? '',
  );
  const [submitting, setSubmitting] = useState(false);

  const isRejected = user?.organizerStatus === 'REJECTED';
  const bioWordCount = countWords(organizationBio);
  const isBioTooLong = bioWordCount > MAX_ORGANIZATION_BIO_WORDS;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isBioTooLong) {
      toast.error(
        `Giới thiệu / Fanpage không được vượt quá ${MAX_ORGANIZATION_BIO_WORDS} từ`,
      );
      return;
    }

    setSubmitting(true);

    try {
      const res = await usersService.requestOrganizer({
        organizationName: organizationName.trim(),
        organizationBio: organizationBio.trim() || undefined,
      });
      onSubmitted(res.user);
      toast.success(res.message);
    } catch (err) {
      if (err instanceof SessionExpiredError) return;
      toast.error(
        err instanceof Error ? err.message : 'Gửi yêu cầu đối tác thất bại',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      {isRejected && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-red-600" />
          <div className="space-y-1">
            <p className="font-semibold">
              Yêu cầu trở thành Nhà tổ chức lần trước đã bị từ chối
            </p>
            <p>
              Lý do:{' '}
              <span className="font-medium">
                {user?.organizerRejectionReason ||
                  'Thông tin xác minh chưa đầy đủ'}
              </span>
            </p>
            <p className="text-xs text-red-700">
              Bạn có thể cập nhật lại thông tin bên dưới và gửi yêu cầu xét duyệt
              lại.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="mb-6">
          <h1 className="text-lg font-semibold">Đăng ký trở thành đối tác</h1>
          <p className="text-sm text-muted-foreground">
            Cung cấp thông tin đơn vị tổ chức để xét duyệt
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="organizationName">
                Tên đơn vị tổ chức
              </FieldLabel>
              <Input
                id="organizationName"
                type="text"
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                required
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="organizationBio">
                Mô tả về tổ chức kèm theo các trang thông tin, mạng xã hội của
                nhà tổ chức sự kiện
              </FieldLabel>
              <Textarea
                id="organizationBio"
                rows={4}
                value={organizationBio}
                aria-invalid={isBioTooLong}
                placeholder={`Nhập giới thiệu về đơn vị tổ chức, đường dẫn Fanpage hoặc Website (tối đa ${MAX_ORGANIZATION_BIO_WORDS} từ)...`}
                onChange={(e) => setOrganizationBio(e.target.value)}
                className="[field-sizing:fixed] min-h-24 max-h-56 resize-y overflow-y-auto"
              />
              <FieldDescription
                className={isBioTooLong ? 'text-destructive' : undefined}
              >
                {bioWordCount}/{MAX_ORGANIZATION_BIO_WORDS} từ
              </FieldDescription>
            </Field>

            <Field>
              <Button type="submit" disabled={submitting} className="w-fit">
                {submitting
                  ? 'Đang gửi yêu cầu...'
                  : isRejected
                    ? 'Gửi lại yêu cầu xét duyệt'
                    : 'Gửi yêu cầu trở thành đối tác'}
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </div>
    </div>
  );
}
