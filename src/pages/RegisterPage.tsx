import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { registerWithEmail } from '@/services/firebase/auth.service';
import { isFirebaseConfigured } from '@/services/firebase/firebase';
import { ErrorState } from '@/components/common/ErrorState';

const registerSchema = z
  .object({
    displayName: z.string().min(2, 'Enter your name (at least 2 characters).'),
    email: z.string().email('Enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);
    try {
      await registerWithEmail(values.email, values.password, values.displayName);
      navigate('/onboarding');
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Registration failed. Please try again.'
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F8F5EF] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[#E9E1D5] bg-[#FFFDF9] p-6 sm:p-8">
        <div className="space-y-1.5">
          <Link to="/" className="font-serif text-2xl font-semibold text-[#38332E]">
            WedMate
          </Link>
          <h1 className="pt-2 font-serif text-3xl font-semibold text-[#38332E]">
            Create your account
          </h1>
          <p className="text-sm text-[#6B6257]">
            Start with your private space, then create or join a couple workspace.
          </p>
        </div>

        {!isFirebaseConfigured ? (
          <div className="mt-4 rounded-lg border border-[#C4934F]/60 bg-[#F8F5EF] p-3 text-xs text-[#38332E]">
            Firebase environment variables are not configured yet. Add your values to{' '}
            <code>.env</code> to register, or{' '}
            <Link to="/dashboard" className="font-semibold underline">
              explore the sample workspace
            </Link>
            .
          </div>
        ) : null}

        {serverError ? <ErrorState className="mt-4" message={serverError} /> : null}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-[#38332E]">
              Your Name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              {...register('displayName')}
              className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#38332E]"
              placeholder="Your Name"
            />
            {errors.displayName ? (
              <p className="mt-1 text-xs text-[#9B433D]">{errors.displayName.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-[#38332E]">
              Email
            </label>
            <input
              id="reg-email"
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
            <label htmlFor="reg-password" className="block text-sm font-medium text-[#38332E]">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              {...register('password')}
              className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#38332E]"
              placeholder="At least 8 characters"
            />
            {errors.password ? (
              <p className="mt-1 text-xs text-[#9B433D]">{errors.password.message}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-medium text-[#38332E]">
              Confirm Password
            </label>
            <input
              id="reg-confirm"
              type="password"
              autoComplete="new-password"
              {...register('confirmPassword')}
              className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#38332E]"
              placeholder="Repeat password"
            />
            {errors.confirmPassword ? (
              <p className="mt-1 text-xs text-[#9B433D]">{errors.confirmPassword.message}</p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-[44px] w-full rounded-lg bg-[#493E33] px-4 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#38332E] disabled:opacity-60"
          >
            {isSubmitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6B6257]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#493E33] underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
