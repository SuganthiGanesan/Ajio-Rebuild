import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, KeyRound, Mail } from 'lucide-react';
import Button from '../../components/common/Button';
import SupabaseNotice from '../../features/auth/SupabaseNotice';
import { sendPasswordResetEmail } from '../../services/authService';
import { isSupabaseConfigured } from '../../services/supabaseClient';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSent(false);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordResetEmail(email);
      setSent(true);
    } catch (err) {
      setError(err?.message || 'Unable to send password reset email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-md border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      <div className="mb-6 text-center">
        <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f9fa] text-[#2c4152]">
          <KeyRound className="h-5 w-5" />
        </span>
        <h1 className="mt-3 text-xl sm:text-2xl font-bold text-[#2c4152]">Forgot Password</h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Enter your registered email and we&apos;ll send you a secure reset link.
        </p>
      </div>

      <SupabaseNotice />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
        </div>
      )}

      {sent && (
        <div
          role="status"
          className="mb-4 flex items-start gap-2.5 rounded-sm border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-900"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <div>
            <p className="font-semibold">Reset Link Sent</p>
            <p className="mt-0.5">
              If an account exists for <span className="font-semibold">{email.trim()}</span>, check your
              inbox and click the link to set a new password.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#2c4152]">
            Email Address
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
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
          {submitting ? 'Sending Reset Link...' : 'Send Reset Link'}
        </Button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
        Remembered your password?{' '}
        <Link to="/auth/login" className="font-semibold text-[#866528] hover:underline">
          Back to Sign In
        </Link>
      </div>
    </div>
  );
}
