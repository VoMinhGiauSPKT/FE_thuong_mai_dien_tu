import { AuthSplitShell } from '@/components/auth/auth-split-shell';
import { RegisterForm } from '@/components/auth/register-form';

export default function RegisterPage() {
  return (
    <AuthSplitShell>
      <RegisterForm />
    </AuthSplitShell>
  );
}
