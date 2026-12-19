import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ChevronDown, ChevronRight, Heart, LogOut, ShoppingBag, User, X } from 'lucide-react';
import { NAV_CATEGORIES } from '../../data/navigation';
import {
  selectAuthUser,
  selectIsAuthenticated,
  selectUserProfile,
  signOut,
} from '../../redux/slices/authSlice';

export default function MobileNavDrawer({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const [expandedId, setExpandedId] = useState(null);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authUser = useSelector(selectAuthUser);
  const profile = useSelector(selectUserProfile);

  const memberName =
    profile?.full_name || authUser?.user_metadata?.full_name || authUser?.email || 'My Profile';

  if (!isOpen) return null;

  const toggleCategory = (id) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 flex h-full w-[86%] max-w-sm flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#2c4152] px-4 py-3.5 text-white">
          <Link to="/" onClick={onClose} className="text-xl font-bold tracking-[0.22em]">
            AJIO
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/90 hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Account Strip */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#f8f9fa] px-4 py-3 text-xs">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link
                to="/profile"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 font-semibold text-[#2c4152] hover:text-[#866528]"
              >
                <User className="h-4 w-4" />
                <span className="max-w-[140px] truncate">{memberName}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  dispatch(signOut());
                  onClose();
                }}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:underline cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          ) : (
            <Link
              to="/auth/login"
              onClick={onClose}
              className="inline-flex items-center gap-2 font-semibold text-[#2c4152] hover:text-[#866528]"
            >
              <User className="h-4 w-4" />
              Sign In / Join AJIO
            </Link>
          )}
          <Link
            to="/collection/luxe"
            onClick={onClose}
            className="rounded-sm bg-[#2c4152] px-2.5 py-1 text-[10px] font-semibold tracking-wider text-white"
          >
            Visit LUXE
          </Link>
        </div>

        {/* Expandable Category Accordions */}
        <nav aria-label="Mobile categories" className="flex-1 overflow-y-auto divide-y divide-slate-100">
          {NAV_CATEGORIES.map((category) => {
            const isExpanded = expandedId === category.id;
            return (
              <div key={category.id} className="bg-white">
                <div className="flex items-center justify-between px-4 py-3">
                  <Link
                    to={category.href}
                    onClick={onClose}
                    className="text-sm font-semibold tracking-wide text-[#2c4152]"
                  >
                    {category.label}
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    aria-expanded={isExpanded}
                    aria-label={`Toggle ${category.label} subcategories`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 cursor-pointer"
                  >
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-[#2c4152]" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="space-y-4 bg-[#f8f9fa] px-5 pb-4 pt-2">
                    {category.columns.map((col) => (
                      <div key={col.heading}>
                        <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#866528]">
                          {col.heading}
                        </p>
                        <ul className="space-y-1.5 pl-1">
                          {col.links.map((item) => (
                            <li key={item.label}>
                              <Link
                                to={item.href}
                                onClick={onClose}
                                className="block py-0.5 text-xs text-slate-600 hover:text-[#2c4152]"
                              >
                                {item.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Quick Links */}
        <div className="grid grid-cols-3 border-t border-slate-200 bg-white text-center text-[11px] font-medium text-[#2c4152]">
          <Link
            to="/wishlist"
            onClick={onClose}
            className="flex flex-col items-center gap-1 py-3 hover:bg-slate-50"
          >
            <Heart className="h-4 w-4" />
            Wishlist
          </Link>
          <Link
            to="/cart"
            onClick={onClose}
            className="flex flex-col items-center gap-1 border-x border-slate-100 py-3 hover:bg-slate-50"
          >
            <ShoppingBag className="h-4 w-4" />
            Bag
          </Link>
          <Link
            to="/profile"
            onClick={onClose}
            className="flex flex-col items-center gap-1 py-3 hover:bg-slate-50"
          >
            <User className="h-4 w-4" />
            Profile
          </Link>
        </div>
      </aside>
    </div>
  );
}
