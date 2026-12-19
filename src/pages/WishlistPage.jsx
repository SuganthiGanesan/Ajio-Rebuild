import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle, Check, Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import Container from '../components/common/Container';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import ProductCard from '../components/product/ProductCard';
import { getAllProducts } from '../services/catalogService';
import {
  selectAuthError,
  selectAuthInitialized,
  selectAuthSyncStatus,
} from '../redux/slices/authSlice';
import { addItemToCart } from '../redux/slices/cartSlice';
import {
  clearAllWishlist,
  clearWishlistSyncError,
  removeWishlist,
  selectWishlistIds,
  selectWishlistSyncError,
} from '../redux/slices/wishlistSlice';
import { buildCartPayload, getDefaultValidVariant } from '../utils/cartHelpers';

export default function WishlistPage() {
  const dispatch = useDispatch();
  const wishlistIds = useSelector(selectWishlistIds);
  const wishlistSyncError = useSelector(selectWishlistSyncError);
  const authInitialized = useSelector(selectAuthInitialized);
  const syncStatus = useSelector(selectAuthSyncStatus);
  const authError = useSelector(selectAuthError);

  const isHydrating = !authInitialized || syncStatus === 'syncing';
  const activeSyncError = wishlistSyncError || (syncStatus === 'error' ? authError : null);

  const allProducts = useMemo(() => getAllProducts(), []);
  const [feedback, setFeedback] = useState(null);

  const savedProducts = useMemo(
    () =>
      wishlistIds
        .map((id) => allProducts.find((product) => product.id === id))
        .filter(Boolean),
    [wishlistIds, allProducts]
  );

  const handleMoveToBag = async (product) => {
    const variant = getDefaultValidVariant(product);
    if (!variant.valid) {
      setFeedback({
        type: 'error',
        message: `${product.title} is currently out of stock in all sizes.`,
      });
      return;
    }

    try {
      await dispatch(addItemToCart(buildCartPayload(product, variant))).unwrap();
      await dispatch(removeWishlist(product.id)).unwrap();
      setFeedback({
        type: 'success',
        message: `Moved ${product.title} (${variant.size}) to your Shopping Bag.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: typeof err === 'string' ? err : err?.message || 'Could not move item to bag.',
      });
    }
  };

  return (
    <Container className="py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'My Wishlist' }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#2c4152]">
            My Wishlist ({savedProducts.length} {savedProducts.length === 1 ? 'item' : 'items'})
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Save your favourite finds and move them to your bag whenever you&apos;re ready.
          </p>
        </div>

        {savedProducts.length > 0 && !isHydrating && (
          <button
            type="button"
            onClick={() => dispatch(clearAllWishlist())}
            className="inline-flex items-center gap-1.5 rounded-sm border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-red-300 hover:text-red-700 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear Wishlist</span>
          </button>
        )}
      </div>

      {activeSyncError && (
        <div
          role="alert"
          className="mt-4 flex items-center justify-between gap-2 rounded-sm border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
        >
          <span className="inline-flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-red-700" />
            <span>{activeSyncError}</span>
          </span>
          {wishlistSyncError && (
            <button
              type="button"
              onClick={() => dispatch(clearWishlistSyncError())}
              aria-label="Dismiss error"
              className="text-red-700 hover:text-red-900 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      {feedback && (
        <div
          role="status"
          className={`mt-4 flex flex-wrap items-center justify-between gap-2 rounded-sm border px-4 py-2.5 text-xs font-medium ${
            feedback.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
        >
          <span className="inline-flex items-center gap-1.5">
            {feedback.type === 'error' ? (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            ) : (
              <Check className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </span>
          {feedback.type === 'success' && (
            <Link to="/cart" className="font-bold underline hover:text-[#2c4152]">
              View Bag
            </Link>
          )}
        </div>
      )}

      {isHydrating ? (
        <div className="mt-6 rounded-lg border border-slate-200 bg-[#f8f9fa] px-6 py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#2c4152]" />
          <p className="mt-3 text-xs font-medium text-slate-600">Loading your wishlist...</p>
        </div>
      ) : savedProducts.length === 0 ? (
        <div className="mt-6 rounded-lg border border-slate-200 bg-[#f8f9fa] px-6 py-16 text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#2c4152] shadow-xs">
            <Heart className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-[#2c4152]">Your Wishlist is Empty</h2>
          <p className="mt-1.5 max-w-md mx-auto text-xs sm:text-sm text-slate-600">
            Tap the heart icon on any product card or detail page to save styles here.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link to="/products">
              <Button variant="primary" size="md">
                Explore Styles
              </Button>
            </Link>
            <Link to="/">
              <Button variant="outline" size="md">
                Back to Homepage
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {savedProducts.map((product) => {
            const variant = getDefaultValidVariant(product);
            return (
              <div key={product.id} className="flex flex-col">
                <div className="flex-1">
                  <ProductCard product={product} />
                </div>
                <div className="mt-2 flex gap-2">
                  <Button
                    variant="accent"
                    size="sm"
                    disabled={!variant.valid}
                    onClick={() => handleMoveToBag(product)}
                    className="flex-1 uppercase tracking-wider"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {variant.valid ? 'Move to Bag' : 'Out of Stock'}
                  </Button>
                  <button
                    type="button"
                    onClick={() => dispatch(removeWishlist(product.id))}
                    aria-label={`Remove ${product.title} from saved wishlist`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-slate-300 bg-white text-slate-500 hover:border-red-300 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Container>
  );
}
