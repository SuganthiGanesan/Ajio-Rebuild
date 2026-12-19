import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Eye, EyeOff, Lock, Mail, ShoppingBag } from 'lucide-react';
import Button from '../../components/common/Button';
import SupabaseNotice from '../../features/auth/SupabaseNotice';
import { signInWithEmail } from '../../services/authService';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import { selectIsAuthenticated, setAuthSession } from '../../redux/slices/authSlice';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const redirectTarget = location.state?.from?.pathname || '/profile';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const validate = () => {
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!password) {
      return 'Please enter your password.';
    }
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const data = await signInWithEmail({ email, password });
      if (data?.session) {
        dispatch(setAuthSession(data.session));
      }
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      const msg = err?.message || 'Unable to sign in. Please verify your credentials.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-md border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
      <div className="mb-6 text-center">
        <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#f8f9fa] text-[#2c4152]">
          <ShoppingBag className="h-5 w-5" />
        </span>
        <h1 className="mt-3 text-xl sm:text-2xl font-bold text-[#2c4152]">Welcome to AJIO</h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Sign in to sync your shopping bag, wishlist, and saved addresses.
        </p>
      </div>

      <SupabaseNotice />

      {location.state?.from && (
        <div className="mb-4 rounded-sm border border-slate-200 bg-[#f8f9fa] px-3.5 py-2.5 text-xs text-slate-700">
          Please sign in to access{' '}
          <span className="font-semibold text-[#2c4152]">{location.state.from.pathname}</span>.
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
        >
          {error}
          {error.toLowerCase().includes('email not confirmed') && (
            <div className="mt-1.5">
              <Link
                to={`/auth/verify-email?email=${encodeURIComponent(email.trim())}`}
                className="font-semibold underline hover:text-red-900"
              >
                Resend verification email
              </Link>
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-semibold text-[#2c4152]">
            Email Address
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-sm border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-[#2c4152] placeholder:text-slate-400 focus:border-[#2c4152] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-xs font-semibold text-[#2c4152]">
              Password
            </label>
            <Link
              to="/auth/forgot-password"
              className="text-xs font-medium text-[#866528] hover:underline"
            >
              Forgot Password?
            </Link>
          </div>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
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

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={submitting || !isSupabaseConfigured}
          className="w-full"
        >
          {submitting ? 'Signing In...' : 'Sign In'}
        </Button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
        New to AJIO?{' '}
        <Link to="/auth/register" className="font-semibold text-[#866528] hover:underline">
          Create an Account
        </Link>
      </div>
    </div>
  );
}
