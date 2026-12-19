import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ChevronDown, Heart, Menu, ShoppingBag, User } from 'lucide-react';
import { NAV_CATEGORIES } from '../../data/navigation';
import {
  closeMegaMenu,
  closeMobileMenu,
  openMobileMenu,
  setActiveMegaMenuId,
} from '../../redux/slices/uiSlice';
import { selectCartTotalCount } from '../../redux/slices/cartSlice';
import { selectWishlistCount } from '../../redux/slices/wishlistSlice';
import {
  selectAuthUser,
  selectIsAuthenticated,
  selectUserProfile,
  signOut,
} from '../../redux/slices/authSlice';
import Container from '../common/Container';
import SearchBar from './SearchBar';
import MegaMenu from './MegaMenu';
import MobileNavDrawer from './MobileNavDrawer';

export default function Header() {
  const dispatch = useDispatch();
  const activeMegaMenuId = useSelector((state) => state.ui.activeMegaMenuId);
  const isMobileMenuOpen = useSelector((state) => state.ui.isMobileMenuOpen);
  const cartCount = useSelector(selectCartTotalCount);
  const wishlistCount = useSelector(selectWishlistCount);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const authUser = useSelector(selectAuthUser);
  const profile = useSelector(selectUserProfile);
  const closeTimerRef = useRef(null);

  const memberName =
    profile?.full_name || authUser?.user_metadata?.full_name || authUser?.email || 'Account';

  const activeCategory = NAV_CATEGORIES.find((cat) => cat.id === activeMegaMenuId) || null;

  const cancelScheduledClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(() => {
      dispatch(closeMegaMenu());
    }, 120);
  };

  const handleOpenCategory = (id) => {
    cancelScheduledClose();
    dispatch(setActiveMegaMenuId(id));
  };

  const handleCloseMegaMenu = () => {
    cancelScheduledClose();
    dispatch(closeMegaMenu());
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        dispatch(closeMegaMenu());
        dispatch(closeMobileMenu());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      cancelScheduledClose();
    };
  }, [dispatch]);

  return (
    <header
      className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-[0_2px_8px_rgba(44,65,82,0.06)]"
      onMouseLeave={scheduleClose}
      onMouseEnter={cancelScheduledClose}
    >
      {/* Top Utility Strip (Desktop & Tablet) */}
      <div className="hidden md:block border-b border-slate-100 bg-white">
        <Container className="flex h-7 items-center justify-end gap-5 text-[11px] text-slate-600">
          {isAuthenticated ? (
            <>
              <Link to="/profile" className="font-semibold text-[#2c4152] hover:underline">
                Hi, {memberName}
              </Link>
              <button
                type="button"
                onClick={() => dispatch(signOut())}
                className="transition-colors hover:text-[#2c4152] hover:underline cursor-pointer"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link to="/auth/login" className="transition-colors hover:text-[#2c4152] hover:underline">
              Sign In / Join AJIO
            </Link>
          )}
          <Link to="/order-tracking" className="transition-colors hover:text-[#2c4152] hover:underline">
            Customer Care
          </Link>
          <Link
            to="/collection/luxe"
            className="inline-flex h-full items-center bg-[#1c1c1c] px-3 text-[10px] font-semibold tracking-wider text-white transition-colors hover:bg-[#2c4152]"
          >
            Visit LUXE
          </Link>
        </Container>
      </div>

      {/* Primary Header Row */}
      <Container className="flex h-14 sm:h-16 items-center justify-between gap-3 lg:gap-6">
        {/* Left: Mobile Trigger + Wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => dispatch(openMobileMenu())}
            aria-label="Open navigation menu"
            aria-expanded={isMobileMenuOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#2c4152] hover:bg-slate-100 lg:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link
            to="/"
            aria-label="AJIO Rebuilt Home"
            onClick={handleCloseMegaMenu}
            className="flex items-center gap-1.5 text-2xl sm:text-[28px] font-bold tracking-[0.24em] text-[#2c4152]"
          >
            <span>AJIO</span>
          </Link>
        </div>

        {/* Center: Desktop Primary Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex h-full items-center gap-1 xl:gap-3">
          {NAV_CATEGORIES.map((category) => {
            const isOpen = activeMegaMenuId === category.id;
            return (
              <div
                key={category.id}
                className="relative flex h-full items-center"
                onMouseEnter={() => handleOpenCategory(category.id)}
              >
                <div
                  className={`inline-flex h-full items-center gap-0.5 border-b-2 px-2.5 text-xs xl:text-[13px] font-medium tracking-wider transition-colors ${
                    isOpen
                      ? 'border-[#2c4152] text-[#2c4152] font-semibold'
                      : 'border-transparent text-[#2c4152] hover:border-[#866528] hover:text-[#866528]'
                  }`}
                >
                  <Link
                    to={category.href}
                    onClick={handleCloseMegaMenu}
                    onFocus={() => handleOpenCategory(category.id)}
                    className="inline-flex h-full items-center"
                  >
                    {category.label}
                  </Link>
                  <button
                    type="button"
                    aria-label={`Expand ${category.label} menu`}
                    aria-expanded={isOpen}
                    aria-controls={`mega-menu-${category.id}`}
                    onClick={() => handleOpenCategory(isOpen ? null : category.id)}
                    className="inline-flex h-6 w-5 items-center justify-center text-slate-400 hover:text-[#2c4152] cursor-pointer"
                  >
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#2c4152]' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>
            );
          })}
        </nav>

        {/* Right: Search + Account/Wishlist/Cart Icons */}
        <div className="flex flex-1 items-center justify-end gap-2.5 sm:gap-3 lg:max-w-md">
          <div className="hidden md:block flex-1 max-w-xs lg:max-w-sm">
            <SearchBar />
          </div>

          <Link
            to="/profile"
            aria-label="Account and Profile"
            title="Account"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-[#2c4152] transition-colors hover:border-[#2c4152] hover:bg-slate-50 md:hidden"
          >
            <User className="h-4 w-4" />
          </Link>

          <Link
            to="/profile"
            aria-label="My Account"
            title="My Account"
            className="hidden md:inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-[#2c4152] transition-colors hover:border-[#2c4152] hover:bg-slate-50"
          >
            <User className="h-4 w-4" />
          </Link>

          <Link
            to="/wishlist"
            aria-label={`Wishlist${wishlistCount > 0 ? ` (${wishlistCount} items)` : ''}`}
            title="Wishlist"
            className="btn-icon-circle relative"
          >
            <Heart className="h-4 w-4" />
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#866528] px-1 text-[10px] font-bold leading-none text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label={`Shopping Cart${cartCount > 0 ? ` (${cartCount} items)` : ''}`}
            title="Shopping Bag"
            className="btn-icon-circle relative"
          >
            <ShoppingBag className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#b91c1c] px-1 text-[10px] font-bold leading-none text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </Container>

      {/* Mobile Search Row */}
      <div className="border-t border-slate-100 bg-white px-4 py-2 md:hidden">
        <SearchBar />
      </div>

      {/* Desktop Mega Menu Dropdown */}
      <MegaMenu category={activeCategory} onClose={handleCloseMegaMenu} />

      {/* Mobile Slide-Over Navigation Drawer */}
      <MobileNavDrawer isOpen={isMobileMenuOpen} onClose={() => dispatch(closeMobileMenu())} />
    </header>
  );
}
