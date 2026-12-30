import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Gem } from 'lucide-react';
import { applyFieldErrors, parseApiError } from '@/core/api/errors';
import { useAuth, type LoginRedirectState } from '@/core/auth';
import { Button, Card, Input } from '@/core/ui';
import { useApiMutation } from '@/core/utils/useApiMutation';
import { login } from '../api';

/**
 * WORKED EXAMPLE 1: a complete form.
 *  1. zod schema = client-side validation rules (mirror the backend's rules, the server still checks).
 *  2. react-hook-form + zodResolver = form state and errors.
 *  3. useApiMutation = the API call (toasts handled for us; here we show errors inline instead).
 *  4. Server fieldErrors are mapped onto the inputs with applyFieldErrors.
 *  5. On success: store the session and go back to the page the user wanted.
 */
const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .max(150, 'Email cannot exceed 150 characters')
    .pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Password is required').max(72, 'Password cannot exceed 72 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

/** Form fields that can receive server fieldErrors (see applyFieldErrors). */
const LOGIN_FIELDS = ['email', 'password'] as const;

export default function LoginPage() {
  const { user, signIn } = useAuth();
  const location = useLocation();
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  // Where RequireAuth sent us from (e.g. /orders/12), so we can return there after login.
  // After an expired session only the same user goes back there; anyone else starts at home.
  const redirect = location.state as LoginRedirectState | null;

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const loginMutation = useApiMutation(login, {
    errorToast: false, // errors are shown inside the form
    // Storing the session re-renders this page, and the <Navigate> below takes the user on.
    onSuccess: (response) => signIn(response),
    onError: (error) => {
      // Only true when a server field error matched one of our inputs; otherwise show the message.
      if (applyFieldErrors(error, setError, LOGIN_FIELDS)) {
        setFormError(null);
        return;
      }
      const { status, message } = parseApiError(error);
      if (status === 401) setFormError('Incorrect email or password.');
      else if (status === 403) setFormError('This account is deactivated. Contact an administrator.');
      else setFormError(message);
    },
  });

  if (user) {
    const sameUser = redirect?.forUserId === undefined || redirect.forUserId === user.userId;
    return <Navigate to={redirect?.from && sameUser ? redirect.from : '/'} replace />;
  }

  const onSubmit = (values: LoginForm) => {
    setFormError(null);
    loginMutation.mutate(values);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 rounded-xl bg-brand-700 p-3 text-gold-300 shadow-sm">
            <Gem size={28} aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">Jewellery Shop</h1>
          <p className="mt-1 text-sm text-stone-500">Sign in to the shop management system</p>
        </div>

        <Card className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            {formError && (
              <div
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                role="alert"
              >
                {formError}
              </div>
            )}

            <Input
              label="Email"
              type="email"
              autoComplete="username"
              autoFocus
              placeholder="you@shop.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="relative">
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="pr-10"
                error={errors.password?.message}
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-[30px] rounded p-1 text-stone-400 hover:text-stone-700"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <Button type="submit" className="w-full" loading={loginMutation.isPending}>
              Sign in
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-xs text-stone-400">
          Accounts are created by an administrator. Forgot your password? Ask your admin.
        </p>
      </div>
    </div>
  );
}
