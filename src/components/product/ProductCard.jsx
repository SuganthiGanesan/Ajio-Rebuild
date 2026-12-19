import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Heart, Star } from 'lucide-react';
import { selectIsWishlisted, toggleWishlist } from '../../redux/slices/wishlistSlice';
import { formatINR, getDiscountPercent } from '../../utils/currency';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const wishlisted = useSelector(selectIsWishlisted(product.id));
  const [imgError, setImgError] = useState(false);

  const discount = product.discountPercent ?? getDiscountPercent(product.mrp, product.price);
  const primaryImage = product.images?.[0];

  const handleToggleWishlist = (event) => {
    event.preventDefault();
    event.stopPropagation();
    dispatch(toggleWishlist(product.id)).unwrap().catch(() => {});
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-slate-100 bg-white transition-shadow duration-200 hover:shadow-md">
      <Link to={`/product/${product.slug}`} className="relative block aspect-[3/4] overflow-hidden bg-slate-100">
        {!imgError && primaryImage ? (
          <img
            src={primaryImage}
            alt={`${product.brand} ${product.title}`}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-4 text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#2c4152]">
              {product.brand}
            </span>
            <span className="mt-1 text-[11px] text-slate-500">{product.category}</span>
          </div>
        )}

        {discount > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-sm bg-[#2c4152]/90 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-white">
            {discount}% OFF
          </span>
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          aria-pressed={wishlisted}
          className={`absolute right-2.5 top-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition-colors cursor-pointer ${
            wishlisted
              ? 'bg-[#2c4152] text-white'
              : 'bg-white/90 text-[#2c4152] hover:bg-white'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {product.rating && (
          <div className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-sm bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-[#2c4152] shadow-sm">
            <span>{product.rating}</span>
            <Star className="h-3 w-3 fill-[#d5a249] text-[#d5a249]" />
            <span className="text-[10px] font-normal text-slate-500">({product.ratingCount})</span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-3 text-center">
        <Link to={`/product/${product.slug}`} className="block">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#866528]">
            {product.brand}
          </p>
          <h3 className="mt-1 line-clamp-1 text-xs sm:text-[13px] font-normal text-[#2c4152]">
            {product.title}
          </h3>
        </Link>

        <div className="mt-2 flex flex-wrap items-baseline justify-center gap-1.5 text-xs sm:text-sm">
          <span className="font-semibold text-[#2c4152]">{formatINR(product.price)}</span>
          {product.mrp > product.price && (
            <>
              <span className="text-xs text-slate-400 line-through">{formatINR(product.mrp)}</span>
              <span className="text-[11px] font-medium text-[#866528]">({discount}% off)</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
