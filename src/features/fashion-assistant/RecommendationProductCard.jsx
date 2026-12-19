import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Check, ExternalLink, Heart, ShoppingBag, Star } from 'lucide-react';
import { addItemToCart } from '../../redux/slices/cartSlice';
import { selectIsWishlisted, toggleWishlist } from '../../redux/slices/wishlistSlice';
import { buildCartPayload, getDefaultValidVariant } from '../../utils/cartHelpers';
import { formatINR, getDiscountPercent } from '../../utils/currency';

export default function RecommendationProductCard({ product, compact = false }) {
  const dispatch = useDispatch();
  const wishlisted = useSelector(selectIsWishlisted(product.id));

  const [imgError, setImgError] = useState(false);
  const [bagFeedback, setBagFeedback] = useState(null); // { type: 'ok' | 'err', msg: string }
  const [busyBag, setBusyBag] = useState(false);

  const variant = getDefaultValidVariant(product);
  const discount = product.discountPercent ?? getDiscountPercent(product.mrp, product.price);
  const imageSrc = product.images?.[0];

  const handleAddToBag = async () => {
    if (!variant.valid || busyBag) return;
    setBusyBag(true);
    setBagFeedback(null);
    try {
      await dispatch(addItemToCart(buildCartPayload(product, variant))).unwrap();
      setBagFeedback({ type: 'ok', msg: `Added (${variant.size})` });
    } catch (err) {
      setBagFeedback({
        type: 'err',
        msg: typeof err === 'string' ? err : 'Could not add to bag',
      });
    } finally {
      setBusyBag(false);
    }
  };

  const handleToggleWishlist = async () => {
    try {
      await dispatch(toggleWishlist(product.id)).unwrap();
    } catch (err) {
      setBagFeedback({
        type: 'err',
        msg: typeof err === 'string' ? err : 'Could not update wishlist',
      });
    }
  };

  return (
    <article className="flex flex-col overflow-hidden rounded-md border border-slate-200 bg-white text-xs shadow-2xs transition-shadow hover:shadow-sm">
      <div className="flex gap-2.5 p-2.5">
        <Link
          to={`/product/${product.slug}`}
          className={`${compact ? 'h-20 w-16' : 'h-24 w-20'} shrink-0 overflow-hidden rounded-sm bg-slate-100`}
        >
          {!imgError && imageSrc ? (
            <img
              src={imageSrc}
              alt={`${product.brand} ${product.title}`}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-slate-100 px-1 text-center text-[10px] font-bold text-[#2c4152]">
              {product.brand}
            </div>
          )}
        </Link>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-1">
            <p className="truncate text-[10px] font-bold uppercase tracking-wider text-[#866528]">
              {product.brand}
            </p>
            {product.rating && (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-sm bg-emerald-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                {product.rating}
                <Star className="h-2.5 w-2.5 fill-white" />
              </span>
            )}
          </div>

          <Link
            to={`/product/${product.slug}`}
            className="line-clamp-2 font-semibold text-[#2c4152] hover:underline"
          >
            {product.title}
          </Link>

          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-sm font-bold text-[#2c4152]">{formatINR(product.price)}</span>
            {product.mrp > product.price && (
              <>
                <span className="text-[11px] text-slate-400 line-through">
                  {formatINR(product.mrp)}
                </span>
                <span className="text-[10px] font-semibold text-[#866528]">({discount}% OFF)</span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <button
              type="button"
              disabled={!variant.valid || busyBag}
              onClick={handleAddToBag}
              aria-label={`Add ${product.title} to bag`}
              className="inline-flex items-center gap-1 rounded-sm bg-[#2c4152] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#1e2d3a] disabled:opacity-45 cursor-pointer"
            >
              {bagFeedback?.type === 'ok' ? (
                <Check className="h-3 w-3" />
              ) : (
                <ShoppingBag className="h-3 w-3" />
              )}
              <span>{variant.valid ? (bagFeedback?.type === 'ok' ? bagFeedback.msg : 'Add to Bag') : 'Out of Stock'}</span>
            </button>

            <button
              type="button"
              onClick={handleToggleWishlist}
              aria-pressed={wishlisted}
              aria-label={`${wishlisted ? 'Remove' : 'Save'} ${product.title} wishlist`}
              className={`inline-flex h-6.5 w-6.5 items-center justify-center rounded-sm border transition-colors cursor-pointer ${
                wishlisted
                  ? 'border-[#2c4152] bg-[#2c4152] text-white'
                  : 'border-slate-300 bg-white text-[#2c4152] hover:border-[#2c4152]'
              }`}
            >
              <Heart className={`h-3 w-3 ${wishlisted ? 'fill-white' : ''}`} />
            </button>

            <Link
              to={`/product/${product.slug}`}
              aria-label={`View ${product.title}`}
              className="inline-flex items-center gap-0.5 rounded-sm border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-[#2c4152] hover:border-[#2c4152]"
            >
              <span>View Product</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </Link>
          </div>

          {bagFeedback?.type === 'err' && (
            <p className="text-[10px] font-medium text-red-700">{bagFeedback.msg}</p>
          )}
        </div>
      </div>
    </article>
  );
}
