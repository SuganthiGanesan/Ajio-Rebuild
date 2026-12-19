import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  selectAuthInitialized,
  selectIsAuthenticated,
} from '../../redux/slices/authSlice';

export default function ProtectedRoute({ children }) {
  const location = useLocation();
  const initialized = useSelector(selectAuthInitialized);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (!initialized) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4 py-12">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#2c4152]" />
          <p className="mt-3 text-xs font-medium text-slate-600">Checking your session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  return children || <Outlet />;
}
