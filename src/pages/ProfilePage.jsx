import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  CheckCircle2,
  Heart,
  KeyRound,
  LogOut,
  MapPin,
  Package,
  Settings,
  ShoppingBag,
  User,
} from 'lucide-react';
import Container from '../components/common/Container';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import AddressManagerSection from '../features/checkout/AddressManagerSection';
import {
  saveUserProfile,
  selectAuthSyncStatus,
  selectAuthUser,
  selectUserAddresses,
  selectUserProfile,
  signOut,
} from '../redux/slices/authSlice';
import { selectCartTotalCount } from '../redux/slices/cartSlice';
import { selectWishlistCount } from '../redux/slices/wishlistSlice';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const authUser = useSelector(selectAuthUser);
  const profile = useSelector(selectUserProfile);
  const addresses = useSelector(selectUserAddresses);
  const syncStatus = useSelector(selectAuthSyncStatus);
  const cartCount = useSelector(selectCartTotalCount);
  const wishlistCount = useSelector(selectWishlistCount);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');

  useEffect(() => {
    setFullName(profile?.full_name || authUser?.user_metadata?.full_name || '');
    setPhone(profile?.phone || '');
  }, [profile, authUser]);

  const displayName = profile?.full_name || authUser?.user_metadata?.full_name || 'AJIO Member';
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'AJ';

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    if (!authUser?.id) return;
    setProfileSaving(true);
    setProfileMessage('');
    try {
      await dispatch(
        saveUserProfile({
          userId: authUser.id,
          updates: { full_name: fullName, phone },
        })
      ).unwrap();
      setProfileMessage('Personal information updated.');
    } catch (err) {
      setProfileMessage(typeof err === 'string' ? err : 'Could not update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSignOut = async () => {
    navigate('/', { replace: true });
    await dispatch(signOut());
  };

  return (
    <Container className="py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'My Account' }]} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Account Navigation Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="rounded-md border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#2c4152] text-base font-bold text-white">
                {initials}
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-[#2c4152]">{displayName}</h1>
                <p className="truncate text-xs text-slate-500">{authUser?.email}</p>
                {syncStatus === 'synced' && (
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-sm bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" />
                    Bag & Wishlist Synced
                  </span>
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
              <Link
                to="/cart"
                className="flex items-center gap-2 rounded-sm border border-slate-200 p-3 text-xs transition-colors hover:border-[#2c4152]"
              >
                <ShoppingBag className="h-4 w-4 text-[#2c4152]" />
                <div>
                  <p className="font-bold text-[#2c4152]">{cartCount}</p>
                  <p className="text-[11px] text-slate-500">In Bag</p>
                </div>
              </Link>
              <Link
                to="/wishlist"
                className="flex items-center gap-2 rounded-sm border border-slate-200 p-3 text-xs transition-colors hover:border-[#2c4152]"
              >
                <Heart className="h-4 w-4 text-[#866528]" />
                <div>
                  <p className="font-bold text-[#2c4152]">{wishlistCount}</p>
                  <p className="text-[11px] text-slate-500">Saved</p>
                </div>
              </Link>
            </div>

            {/* Required Profile Navigation Sections */}
            <nav aria-label="Account sections" className="mt-5 space-y-1 border-t border-slate-100 pt-4 text-xs font-semibold">
              <a
                href="#personal-information"
                className="flex items-center gap-2.5 rounded-sm px-3 py-2 text-[#2c4152] hover:bg-slate-50"
              >
                <User className="h-4 w-4 text-slate-500" />
                Personal Information
              </a>
              <a
                href="#my-addresses"
                className="flex items-center gap-2.5 rounded-sm px-3 py-2 text-[#2c4152] hover:bg-slate-50"
              >
                <MapPin className="h-4 w-4 text-slate-500" />
                My Addresses ({addresses.length})
              </a>
              <Link
                to="/orders"
                className="flex items-center gap-2.5 rounded-sm px-3 py-2 text-[#2c4152] hover:bg-slate-50"
              >
                <Package className="h-4 w-4 text-slate-500" />
                My Orders
              </Link>
              <Link
                to="/wishlist"
                className="flex items-center gap-2.5 rounded-sm px-3 py-2 text-[#2c4152] hover:bg-slate-50"
              >
                <Heart className="h-4 w-4 text-slate-500" />
                Wishlist ({wishlistCount})
              </Link>
              <a
                href="#account-settings"
                className="flex items-center gap-2.5 rounded-sm px-3 py-2 text-[#2c4152] hover:bg-slate-50"
              >
                <Settings className="h-4 w-4 text-slate-500" />
                Account Settings
              </a>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center gap-2.5 rounded-sm px-3 py-2 text-left text-red-700 hover:bg-red-50 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </nav>
          </div>
        </aside>

        {/* Main Profile Column */}
        <div className="lg:col-span-8 space-y-6">
          {/* Personal Information */}
          <section id="personal-information" className="rounded-md border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <User className="h-4 w-4 text-[#2c4152]" />
              <h2 className="text-base font-bold text-[#2c4152]">Personal Information</h2>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="block text-xs font-semibold text-[#2c4152]">
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 w-full rounded-sm border border-slate-300 px-3 py-2 text-sm text-[#2c4152] focus:border-[#2c4152] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="profile-phone" className="block text-xs font-semibold text-[#2c4152]">
                  Mobile Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="mt-1.5 w-full rounded-sm border border-slate-300 px-3 py-2 text-sm text-[#2c4152] focus:border-[#2c4152] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="profile-email" className="block text-xs font-semibold text-[#2c4152]">
                  Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  disabled
                  value={authUser?.email || ''}
                  className="mt-1.5 w-full rounded-sm border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-1">
                {profileMessage ? (
                  <p className="text-xs font-medium text-emerald-700">{profileMessage}</p>
                ) : (
                  <span />
                )}
                <Button type="submit" variant="primary" size="md" disabled={profileSaving}>
                  {profileSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </section>

          {/* My Addresses (Shared AddressManagerSection) */}
          <div id="my-addresses">
            <AddressManagerSection
              userId={authUser?.id}
              addresses={addresses}
              selectable={false}
            />
          </div>

          {/* My Orders Quick Link Card */}
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-slate-200 bg-white p-6">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f8f9fa] text-[#2c4152]">
                <Package className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#2c4152]">My Orders</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Review your placed orders, delivery addresses, payment status, and order timeline.
                </p>
              </div>
            </div>
            <Link to="/orders">
              <Button variant="primary" size="sm">
                View My Orders
              </Button>
            </Link>
          </section>

          {/* Account Settings */}
          <section id="account-settings" className="rounded-md border border-slate-200 bg-white p-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Settings className="h-4 w-4 text-[#2c4152]" />
              <h2 className="text-base font-bold text-[#2c4152]">Account Settings</h2>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-semibold text-[#2c4152]">Password & Security</p>
                <p className="mt-0.5 text-slate-500">
                  Update your password or request a password reset email anytime.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link to="/auth/reset-password">
                  <Button variant="outline" size="sm">
                    <KeyRound className="h-3.5 w-3.5" />
                    Change Password
                  </Button>
                </Link>
                <Link to="/auth/forgot-password">
                  <Button variant="outline" size="sm">
                    Send Reset Email
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Container>
  );
}
