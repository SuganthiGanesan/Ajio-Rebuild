import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CheckCircle2, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import Button from '../../components/common/Button';
import SupabaseNotice from '../../features/auth/SupabaseNotice';
import { updateUserPassword } from '../../services/authService';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { selectAuthSession } from '../../redux/slices/authSlice';

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const session = useSelector(selectAuthSession);

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await updateUserPassword(password);
      setUpdated(true);
      setTimeout(() => {
        navigate('/profile', { replace: true });
      }, 1500);
    } catch (err) {
      setError(
        err?.message || 'Unable to reset password. Please open the latest link from your email.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-md border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      <div className="mb-6 text-center">
        <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f9fa] text-[#2c4152]">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <h1 className="mt-3 text-xl sm:text-2xl font-bold text-[#2c4152]">Set New Password</h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Choose a strong password for your AJIO account.
        </p>
      </div>

      <SupabaseNotice />

      {isSupabaseConfigured && !session && !updated && (
        <div className="mb-4 rounded-sm border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
          Open this page directly from your password reset email link so Supabase can establish a
          verified recovery session.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {updated ? (
        <div className="rounded-sm border border-emerald-200 bg-emerald-50 p-4 text-center text-xs text-emerald-900">
          <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-700" />
          <p className="mt-2 font-bold">Password Updated</p>
          <p className="mt-1">Redirecting you to your account profile...</p>
          <Link to="/profile" className="mt-3 inline-block font-semibold underline">
            Go to Profile now
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="reset-password" className="block text-xs font-semibold text-[#2c4152]">
              New Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reset-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full rounded-sm border border-slate-300 bg-white py-2.5 pl-9 pr-10 text-sm text-[#2c4152] placeholder:text-slate-400 focus:border-[#2c4152] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-[#2c4152] cursor-pointer"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="reset-confirm" className="block text-xs font-semibold text-[#2c4152]">
              Confirm New Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="reset-confirm"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                className="w-full rounded-sm border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-[#2c4152] placeholder:text-slate-400 focus:border-[#2c4152] focus:outline-none"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting || !isSupabaseConfigured}
            className="w-full"
          >
            {submitting ? 'Updating Password...' : 'Update Password'}
          </Button>
        </form>
      )}

      <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
        Need a new reset email?{' '}
        <Link to="/auth/forgot-password" className="font-semibold text-[#866528] hover:underline">
          Request Link
        </Link>
      </div>
    </div>
  );
}
