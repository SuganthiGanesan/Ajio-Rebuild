import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Check, Layers, ShoppingBag, Sparkles, User } from 'lucide-react';
import RecommendationProductCard from './RecommendationProductCard';
import { addItemToCart } from '../../redux/slices/cartSlice';
import { buildCartPayload, getDefaultValidVariant } from '../../utils/cartHelpers';
import { formatINR } from '../../utils/currency';

function OutfitRecommendationCard({ outfit }) {
  const dispatch = useDispatch();
  const [status, setStatus] = useState(null); // { ok: boolean, text: string }
  const [adding, setAdding] = useState(false);

  const handleAddCompleteOutfit = async () => {
    if (adding) return;
    setAdding(true);
    setStatus(null);
    try {
      for (const product of outfit.items) {
        const variant = getDefaultValidVariant(product);
        if (!variant.valid) {
          throw new Error(`${product.title} is currently out of stock.`);
        }
        await dispatch(addItemToCart(buildCartPayload(product, variant))).unwrap();
      }
      setStatus({ ok: true, text: `Added ${outfit.items.length} outfit pieces to Bag` });
    } catch (err) {
      setStatus({
        ok: false,
        text: typeof err === 'string' ? err : err?.message || 'Could not add complete outfit.',
      });
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="rounded-md border border-slate-200 bg-[#f8f9fa] p-3 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div className="flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-[#866528]" />
          <span className="text-[11px] font-bold text-[#2c4152]">{outfit.title}</span>
        </div>
        <span className="rounded-sm bg-[#2c4152] px-2 py-0.5 text-[11px] font-bold text-white">
          Outfit Total: {formatINR(outfit.totalPrice)}
        </span>
      </div>

      <div className="space-y-2">
        {outfit.items.map((item) => (
          <RecommendationProductCard key={`${outfit.id}-${item.id}`} product={item} compact={true} />
        ))}
      </div>

      <button
        type="button"
        disabled={adding}
        onClick={handleAddCompleteOutfit}
        className="flex w-full items-center justify-center gap-1.5 rounded-sm bg-[#866528] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#6e521f] disabled:opacity-50 cursor-pointer"
      >
        {status?.ok ? <Check className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
        <span>
          {adding
            ? 'Adding Outfit...'
            : status?.ok
            ? status.text
            : `Add Complete Outfit to Bag (${formatINR(outfit.totalPrice)})`}
        </span>
      </button>

      {status && !status.ok && (
        <p className="text-[11px] font-medium text-red-700">{status.text}</p>
      )}
    </div>
  );
}

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end gap-2">
        <div className="max-w-[85%] rounded-2xl rounded-br-xs bg-[#2c4152] px-3.5 py-2.5 text-xs sm:text-sm text-white shadow-2xs">
          {message.text}
        </div>
        <span className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[#2c4152]">
          <User className="h-3.5 w-3.5" />
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2">
      <span className="mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#866528] text-white">
        <Sparkles className="h-3.5 w-3.5" />
      </span>

      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="rounded-2xl rounded-tl-xs border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-[#2c4152]">
          <p>{message.text}</p>
          {message.followUpQuestion && (
            <p className="mt-1.5 text-[11px] text-slate-600">{message.followUpQuestion}</p>
          )}
        </div>

        {/* Complete Outfits */}
        {Array.isArray(message.outfits) && message.outfits.length > 0 && (
          <div className="space-y-2.5">
            {message.outfits.map((outfit) => (
              <OutfitRecommendationCard key={outfit.id} outfit={outfit} />
            ))}
          </div>
        )}

        {/* Individual Product Matches */}
        {Array.isArray(message.products) && message.products.length > 0 && (
          <div className="space-y-2">
            {message.outfits?.length > 0 && (
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Individual Catalog Matches ({message.products.length})
              </p>
            )}
            {message.products.map((product) => (
              <RecommendationProductCard key={`${message.id}-${product.id}`} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
