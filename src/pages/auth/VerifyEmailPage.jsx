import { useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { CheckCircle2, Mail, MailCheck } from 'lucide-react';
import Button from '../../components/common/Button';
import SupabaseNotice from '../../features/auth/SupabaseNotice';
import { resendVerificationEmail } from '../../services/authService';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { selectAuthUser } from '../../redux/slices/authSlice';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const authUser = useSelector(selectAuthUser);

  const initialEmail = searchParams.get('email') || authUser?.email || '';
  const [email, setEmail] = useState(initialEmail);
  const [submitting, setSubmitting] = useState(false);
  const [resent, setResent] = useState(false);
  const [error, setError] = useState('');

  const linkError = useMemo(() => {
    const hashParams = new URLSearchParams(location.hash.replace(/^#/, ''));
    return (
      searchParams.get('error_description') ||
      hashParams.get('error_description') ||
      ''
    );
  }, [location.hash, searchParams]);

  const isVerifiedSession = Boolean(authUser?.email_confirmed_at);

  const handleResend = async (event) => {
    event.preventDefault();
    setError('');
    setResent(false);

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter the email address you registered with.');
      return;
    }

    setSubmitting(true);
    try {
      await resendVerificationEmail(email);
      setResent(true);
    } catch (err) {
      setError(err?.message || 'Unable to resend verification email.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-md border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      <div className="mb-6 text-center">
        <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f9fa] text-[#2c4152]">
          <MailCheck className="h-5 w-5" />
        </span>
        <h1 className="mt-3 text-xl sm:text-2xl font-bold text-[#2c4152]">
          {isVerifiedSession ? 'Email Verified' : 'Verify Your Email'}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          {isVerifiedSession
            ? 'Your email address has been confirmed and your account is active.'
            : 'Click the confirmation link sent to your inbox to activate your AJIO account.'}
        </p>
      </div>

      <SupabaseNotice />

      {linkError && (
        <div
          role="alert"
          className="mb-4 rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700"
        >
          {linkError}
        </div>
      )}

      {isVerifiedSession ? (
        <div className="space-y-4 text-center">
          <div className="rounded-sm border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
            <CheckCircle2 className="mx-auto h-6 w-6 text-emerald-700" />
            <p className="mt-2 font-semibold">Signed in as {authUser.email}</p>
          </div>
          <Link to="/profile" className="block">
            <Button variant="primary" size="lg" className="w-full">
              Continue to Profile
            </Button>
          </Link>
        </div>
      ) : (
        <>
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {resent && (
            <div
              role="status"
              className="mb-4 rounded-sm border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-900"
            >
              Verification email sent to <span className="font-semibold">{email.trim()}</span>.
            </div>
          )}

          <form onSubmit={handleResend} noValidate className="space-y-4">
            <div>
              <label htmlFor="verify-email" className="block text-xs font-semibold text-[#2c4152]">
                Registered Email Address
              </label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="verify-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-sm border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-[#2c4152] placeholder:text-slate-400 focus:border-[#2c4152] focus:outline-none"
                />
              </div>
            </div>

            <Button
              type="submit"
              variant="outline"
              size="lg"
              disabled={submitting || !isSupabaseConfigured}
              className="w-full"
            >
              {submitting ? 'Sending...' : 'Resend Verification Email'}
            </Button>
          </form>
        </>
      )}

      <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
        Already verified?{' '}
        <Link to="/auth/login" className="font-semibold text-[#866528] hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
}
