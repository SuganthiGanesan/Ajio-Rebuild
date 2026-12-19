import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle, Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import Container from '../components/common/Container';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import CartItemRow from '../features/cart/CartItemRow';
import CartSummary from '../features/cart/CartSummary';
import { getAllProducts } from '../services/catalogService';
import {
  selectAuthError,
  selectAuthInitialized,
  selectAuthSyncStatus,
} from '../redux/slices/authSlice';
import {
  applyCoupon,
  clearAllCartItems,
  clearCartSyncError,
  computeCartSummary,
  removeCoupon,
  removeItemFromCart,
  selectAppliedCoupon,
  selectCartItems,
  selectCartSyncError,
  selectCartTotalCount,
  selectCouponError,
  updateItemQuantityInCart,
} from '../redux/slices/cartSlice';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const items = useSelector(selectCartItems);
  const totalCount = useSelector(selectCartTotalCount);
  const appliedCoupon = useSelector(selectAppliedCoupon);
  const couponError = useSelector(selectCouponError);
  const cartSyncError = useSelector(selectCartSyncError);
  const authInitialized = useSelector(selectAuthInitialized);
  const syncStatus = useSelector(selectAuthSyncStatus);
  const authError = useSelector(selectAuthError);

  const isHydrating = !authInitialized || syncStatus === 'syncing';
  const activeError = cartSyncError || (syncStatus === 'error' ? authError : null);

  const allProducts = useMemo(() => getAllProducts(), []);

  const enrichedItems = useMemo(
    () =>
      items.map((item) => {
        const liveProduct = allProducts.find((p) => p.id === item.productId);
        if (!liveProduct) {
          return { item, liveStock: 0, isUnavailable: true };
        }
        const liveStock = item.size ? liveProduct.sizeStock?.[item.size] ?? 0 : 1;
        return { item, liveStock, isUnavailable: liveStock <= 0 };
      }),
    [items, allProducts]
  );

  const hasUnavailableItems = enrichedItems.some((entry) => entry.isUnavailable);
  const summary = useMemo(
    () => computeCartSummary(items, appliedCoupon),
    [items, appliedCoupon]
  );

  return (
    <Container className="py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Shopping Bag' }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold text-[#2c4152]">
          My Bag ({totalCount} {totalCount === 1 ? 'item' : 'items'})
        </h1>

        {items.length > 0 && !isHydrating && (
          <button
            type="button"
            onClick={() => dispatch(clearAllCartItems())}
            className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-red-300 hover:text-red-700 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Bag</span>
          </button>
        )}
      </div>

      {activeError && (
        <div
          role="alert"
          className="mt-4 flex items-center justify-between gap-2 rounded-sm border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
        >
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
            <span>{activeError}</span>
          </span>
          {cartSyncError && (
            <button
              type="button"
              onClick={() => dispatch(clearCartSyncError())}
              aria-label="Dismiss error"
              className="text-red-700 hover:text-red-900 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {isHydrating ? (
        <div className="mt-6 rounded-lg border border-slate-200 bg-[#f8f9fa] px-6 py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#2c4152]" />
          <p className="mt-3 text-xs font-medium text-slate-600">
            Loading your shopping bag...
          </p>
        </div>
      ) : items.length === 0 ? (
        <div className="mt-6 rounded-lg border border-slate-200 bg-[#f8f9fa] px-6 py-16 text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#2c4152] shadow-xs">
            <ShoppingBag className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-[#2c4152]">Your Shopping Bag is Empty</h2>
          <p className="mt-1.5 max-w-md mx-auto text-xs sm:text-sm text-slate-600">
            Looks like you haven&apos;t added any styles yet. Explore new arrivals or move items from your wishlist.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/products">
              <Button variant="primary" size="md">
                Continue Shopping
              </Button>
            </Link>
            <Link to="/wishlist">
              <Button variant="outline" size="md">
                <Heart className="h-4 w-4" />
                View Wishlist
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8 space-y-3.5">
            {enrichedItems.map(({ item, liveStock, isUnavailable }) => (
              <CartItemRow
                key={item.key}
                item={item}
                liveStock={liveStock}
                isUnavailable={isUnavailable}
                onUpdateQuantity={(key, quantity) =>
                  dispatch(updateItemQuantityInCart({ key, quantity }))
                }
                onRemove={(key) => dispatch(removeItemFromCart(key))}
              />
            ))}
          </div>

          <aside className="lg:col-span-4 lg:sticky lg:top-28">
            <CartSummary
              summary={summary}
              appliedCoupon={appliedCoupon}
              couponError={couponError}
              hasUnavailableItems={hasUnavailableItems}
              onApplyCoupon={(code) => dispatch(applyCoupon(code))}
              onRemoveCoupon={() => dispatch(removeCoupon())}
              onCheckout={() => navigate('/checkout')}
            />
          </aside>
        </div>
      )}
    </Container>
  );
}
