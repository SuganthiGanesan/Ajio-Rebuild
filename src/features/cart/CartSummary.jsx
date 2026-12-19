import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tag, X } from 'lucide-react';
import Button from '../../components/common/Button';
import { formatINR } from '../../utils/currency';

export default function CartSummary({
  summary,
  appliedCoupon,
  couponError,
  hasUnavailableItems,
  onApplyCoupon,
  onRemoveCoupon,
  onCheckout,
}) {
  const [couponInput, setCouponInput] = useState('');

  const handleCouponSubmit = (event) => {
    event.preventDefault();
    if (!couponInput.trim()) return;
    onApplyCoupon(couponInput);
  };

  return (
    <div className="rounded-md border border-slate-200 bg-[#f8f9fa] p-5 space-y-4">
      <h2 className="text-sm font-bold uppercase tracking-wider text-[#2c4152]">Order Summary</h2>

      {/* Coupon Code Box */}
      <div className="rounded-sm border border-slate-200 bg-white p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-[#2c4152]">
          <Tag className="h-3.5 w-3.5 text-[#866528]" />
          <span>Apply Coupon</span>
        </p>

        {appliedCoupon ? (
          <div className="mt-2 flex items-center justify-between rounded-sm border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-800">
            <span>
              <strong>{appliedCoupon}</strong> applied ({summary.couponDetails?.label})
            </span>
            <button
              type="button"
              onClick={onRemoveCoupon}
              aria-label="Remove applied coupon"
              className="text-emerald-800 hover:text-red-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleCouponSubmit} className="mt-2 flex gap-2">
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Try NEW30 or AJIO10"
              aria-label="Enter coupon code"
              className="flex-1 rounded-sm border border-slate-300 px-2.5 py-1.5 text-xs uppercase text-[#2c4152] placeholder:normal-case focus:border-[#2c4152] focus:outline-none"
            />
            <Button type="submit" variant="outline" size="sm">
              Apply
            </Button>
          </form>
        )}

        {couponError && <p className="mt-1.5 text-[11px] text-red-700">{couponError}</p>}
      </div>

      {/* Price Breakdown */}
      <dl className="space-y-2.5 border-t border-slate-200 pt-3 text-xs sm:text-sm">
        <div className="flex justify-between text-slate-600">
          <dt>Bag Total (MRP)</dt>
          <dd>{formatINR(summary.mrpTotal)}</dd>
        </div>
        {summary.bagDiscount > 0 && (
          <div className="flex justify-between text-emerald-700 font-medium">
            <dt>Bag Discount</dt>
            <dd>- {formatINR(summary.bagDiscount)}</dd>
          </div>
        )}
        <div className="flex justify-between text-slate-700">
          <dt>Subtotal</dt>
          <dd className="font-semibold">{formatINR(summary.subtotal)}</dd>
        </div>
        {summary.couponDiscount > 0 && (
          <div className="flex justify-between text-emerald-700 font-medium">
            <dt>Coupon Savings ({appliedCoupon})</dt>
            <dd>- {formatINR(summary.couponDiscount)}</dd>
          </div>
        )}
        <div className="flex justify-between text-slate-600">
          <dt>Delivery Fee</dt>
          <dd className={summary.deliveryFee === 0 ? 'font-semibold text-emerald-700' : ''}>
            {summary.deliveryFee === 0 ? 'FREE' : formatINR(summary.deliveryFee)}
          </dd>
        </div>

        <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-[#2c4152]">
          <dt>Order Total</dt>
          <dd>{formatINR(summary.total)}</dd>
        </div>
      </dl>

      {summary.totalSavings > 0 && (
        <div className="rounded-sm bg-emerald-50 border border-emerald-200 px-3 py-2 text-center text-xs font-semibold text-emerald-800">
          You save {formatINR(summary.totalSavings)} on this order!
        </div>
      )}

      {hasUnavailableItems && (
        <p className="text-[11px] font-medium text-amber-800">
          Please remove out-of-stock items before proceeding to checkout.
        </p>
      )}

      <div className="space-y-2.5 pt-1">
        <Button
          variant="accent"
          size="lg"
          disabled={hasUnavailableItems}
          onClick={onCheckout}
          className="w-full"
        >
          Proceed to Checkout
        </Button>

        <Link to="/products" className="block">
          <Button variant="outline" size="md" className="w-full">
            Continue Shopping
          </Button>
        </Link>
      </div>
    </div>
  );
}
