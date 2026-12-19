import { Link } from 'react-router-dom';
import { AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react';
import { formatINR, getDiscountPercent } from '../../utils/currency';

export default function CartItemRow({
  item,
  liveStock,
  isUnavailable,
  onUpdateQuantity,
  onRemove,
}) {
  const effectiveMax = typeof liveStock === 'number' ? liveStock : item.maxStock ?? 10;
  const outOfStock = isUnavailable || effectiveMax <= 0;
  const unitMrp = item.mrp || item.price;
  const discountPercent = getDiscountPercent(unitMrp, item.price);

  return (
    <article
      className={`flex flex-col sm:flex-row sm:items-center gap-4 rounded-md border p-4 transition-colors ${
        outOfStock ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex gap-4 flex-1 min-w-0">
        <Link
          to={`/product/${item.slug}`}
          className="h-28 w-22 shrink-0 overflow-hidden rounded-sm bg-slate-100 border border-slate-100"
        >
          {item.image ? (
            <img
              src={item.image}
              alt={item.title}
              className="h-full w-full object-cover object-center"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-[#2c4152]">
              {item.brand}
            </div>
          )}
        </Link>

        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#866528]">
            {item.brand}
          </p>
          <Link
            to={`/product/${item.slug}`}
            className="block truncate text-sm font-semibold text-[#2c4152] hover:underline"
          >
            {item.title}
          </Link>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
            {item.size && (
              <span>
                Size: <strong className="text-[#2c4152]">{item.size}</strong>
              </span>
            )}
            {item.color && (
              <span>
                Colour: <strong className="text-[#2c4152]">{item.color}</strong>
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-baseline gap-2 pt-0.5">
            <span className="text-sm font-bold text-[#2c4152]">
              {formatINR(item.price * item.quantity)}
            </span>
            {unitMrp > item.price && (
              <>
                <span className="text-xs text-slate-400 line-through">
                  {formatINR(unitMrp * item.quantity)}
                </span>
                <span className="text-[11px] font-semibold text-[#866528]">
                  ({discountPercent}% OFF)
                </span>
              </>
            )}
          </div>

          {outOfStock ? (
            <p className="inline-flex items-center gap-1 pt-1 text-xs font-semibold text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>Selected size/variant is currently out of stock. Remove to continue.</span>
            </p>
          ) : effectiveMax <= 4 ? (
            <p className="text-[11px] font-medium text-amber-700">
              Only {effectiveMax} left in {item.size}
            </p>
          ) : null}
        </div>
      </div>

      {/* Quantity Controls & Remove */}
      <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 border-t border-slate-100 pt-3 sm:border-t-0 sm:pt-0">
        <div className="inline-flex items-center rounded-sm border border-slate-300 bg-white">
          <button
            type="button"
            disabled={outOfStock || item.quantity <= 1}
            onClick={() => onUpdateQuantity(item.key, item.quantity - 1)}
            aria-label={`Decrease quantity for ${item.title}`}
            className="inline-flex h-8 w-8 items-center justify-center text-[#2c4152] hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span
            aria-label={`Quantity for ${item.title}`}
            className="w-9 text-center text-xs font-bold text-[#2c4152]"
          >
            {item.quantity}
          </span>
          <button
            type="button"
            disabled={outOfStock || item.quantity >= effectiveMax}
            onClick={() => onUpdateQuantity(item.key, item.quantity + 1)}
            aria-label={`Increase quantity for ${item.title}`}
            className="inline-flex h-8 w-8 items-center justify-center text-[#2c4152] hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onRemove(item.key)}
          aria-label={`Remove ${item.title} from bag`}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-red-700 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Remove</span>
        </button>
      </div>
    </article>
  );
}
