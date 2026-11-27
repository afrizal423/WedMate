import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginWithEmail } from '@/services/firebase/auth.service';
import { isFirebaseConfigured } from '@/services/firebase/firebase';
import { ErrorState } from '@/components/common/ErrorState';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

type LoginValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    try {
      await loginWithEmail(values.email, values.password);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Sign in failed. Please try again.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F5EF] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E9E1D5] bg-[#FFFDF9] p-6 sm:p-8">
        <div className="space-y-1.5">
          <Link to="/" className="font-serif text-2xl font-semibold text-[#38332E]">
            WedMate
          </Link>
          <h1 className="pt-2 font-serif text-3xl font-semibold text-[#38332E]">Welcome back</h1>
          <p className="text-sm text-[#6B6257]">Sign in to access your private and shared plan.</p>
        </div>

        {!isFirebaseConfigured ? (
          <div className="mt-4 rounded-lg border border-[#C4934F]/60 bg-[#F8F5EF] p-3 text-xs text-[#38332E]">
            Firebase environment variables are not configured yet. Add your values to{' '}
            <code>.env</code> to enable authentication, or{' '}
            <Link to="/dashboard" className="font-semibold underline">
              open the demo workspace
            </Link>
            .
          </div>
        ) : null}

        {serverError ? <ErrorState className="mt-4" message={serverError} /> : null}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-[#38332E]">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              {...register('email')}
              className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#38332E]"
              placeholder="you@example.com"
            />
            {errors.email ? (
              <p className="mt-1 text-xs text-[#9B433D]">{errors.email.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-[#38332E]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              {...register('password')}
              className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#38332E]"
              placeholder="Minimum 6 characters"
            />
            {errors.password ? (
              <p className="mt-1 text-xs text-[#9B433D]">{errors.password.message}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-[44px] w-full rounded-lg bg-[#493E33] px-4 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#38332E] disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6B6257]">
          New to WedMate?{' '}
          <Link to="/register" className="font-semibold text-[#493E33] underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
