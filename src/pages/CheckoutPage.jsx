import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  ArrowLeft,
  Lock,
  ShoppingBag,
  Tag,
  X,
} from 'lucide-react';
import Container from '../components/common/Container';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import AddressManagerSection from '../features/checkout/AddressManagerSection';
import PaymentMethodSection from '../features/checkout/PaymentMethodSection';
import {
  selectAuthUser,
  selectUserAddresses,
} from '../redux/slices/authSlice';
import {
  applyCoupon,
  clearCart,
  clearGuestCartStorage,
  computeCartSummary,
  removeCoupon,
  selectAppliedCoupon,
  selectCartItems,
  selectCouponError,
} from '../redux/slices/cartSlice';
import {
  placeOrderTransaction,
  validateCartBeforeCheckout,
} from '../services/checkoutService';
import { formatINR } from '../utils/currency';

function generateIdempotencyKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `ord-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const authUser = useSelector(selectAuthUser);
  const addresses = useSelector(selectUserAddresses);
  const cartItems = useSelector(selectCartItems);
  const appliedCoupon = useSelector(selectAppliedCoupon);
  const couponError = useSelector(selectCouponError);

  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponInput, setCouponInput] = useState('');
  const [placingOrder, setPlacingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  // Maintain a single idempotency key per checkout attempt batch to block duplicate orders
  const idempotencyKeyRef = useRef(generateIdempotencyKey());
  const submittingRef = useRef(false);

  useEffect(() => {
    if (addresses.length === 0) {
      setSelectedAddressId(null);
      return;
    }
    const stillExists = addresses.some((a) => a.id === selectedAddressId);
    if (!stillExists) {
      const preferred = addresses.find((a) => a.is_default) || addresses[0];
      setSelectedAddressId(preferred?.id || null);
    }
  }, [addresses, selectedAddressId]);

  const summary = useMemo(
    () => computeCartSummary(cartItems, appliedCoupon),
    [cartItems, appliedCoupon]
  );

  const cartValidation = useMemo(
    () => validateCartBeforeCheckout(cartItems),
    [cartItems]
  );

  const handleCouponSubmit = (event) => {
    event.preventDefault();
    if (!couponInput.trim()) return;
    dispatch(applyCoupon(couponInput));
  };

  const handlePlaceOrder = async () => {
    if (submittingRef.current) return;
    setCheckoutError('');

    if (!authUser?.id) {
      setCheckoutError('Please sign in again before placing your order.');
      return;
    }
    if (!cartValidation.valid) {
      setCheckoutError(cartValidation.message);
      return;
    }
    if (!selectedAddressId) {
      setCheckoutError('Please select or add a delivery address to continue.');
      return;
    }

    submittingRef.current = true;
    setPlacingOrder(true);

    try {
      const createdOrder = await placeOrderTransaction({
        userId: authUser.id,
        addressId: selectedAddressId,
        paymentMethod,
        appliedCoupon,
        idempotencyKey: idempotencyKeyRef.current,
        cartItems,
      });

      // Clear Redux & guest storage ONLY after transactional DB order creation succeeds
      clearGuestCartStorage();
      dispatch(clearCart({ _persistLocal: false }));
      idempotencyKeyRef.current = generateIdempotencyKey();

      navigate(`/order-success/${createdOrder.id}`, { replace: true });
    } catch (err) {
      setCheckoutError(err?.message || 'Could not complete your order. Please try again.');
    } finally {
      submittingRef.current = false;
      setPlacingOrder(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <Container className="py-10">
        <Breadcrumbs items={[{ label: 'Shopping Bag', href: '/cart' }, { label: 'Checkout' }]} />

        <div className="mt-6 rounded-lg border border-slate-200 bg-[#f8f9fa] px-6 py-16 text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#2c4152] shadow-xs">
            <ShoppingBag className="h-7 w-7" />
          </span>
          <h1 className="mt-4 text-xl font-bold text-[#2c4152]">Your Bag is Empty</h1>
          <p className="mt-1.5 mx-auto max-w-md text-xs sm:text-sm text-slate-600">
            Add products to your shopping bag before proceeding to checkout.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/products">
              <Button variant="primary" size="md">
                Explore Products
              </Button>
            </Link>
            <Link to="/orders">
              <Button variant="outline" size="md">
                View My Orders
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'Shopping Bag', href: '/cart' }, { label: 'Checkout' }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#2c4152]">Checkout</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Confirm your delivery address, review bag items, and complete your order.
          </p>
        </div>

        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2c4152] hover:text-[#866528] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Bag
        </Link>
      </div>

      {checkoutError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-sm border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
          <span>{checkoutError}</span>
        </div>
      )}

      {!cartValidation.valid && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-sm border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div>
            <p className="font-bold">Some items in your bag need attention:</p>
            <ul className="mt-1 list-disc pl-4">
              {cartValidation.itemIssues.map((issue) => (
                <li key={issue}>{issue}</li>
              ))}
            </ul>
            <Link to="/cart" className="mt-2 inline-block font-bold underline">
              Return to Shopping Bag to adjust items
            </Link>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Main Column: Address, Items Review, Payment */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section A — Delivery Address */}
          <AddressManagerSection
            userId={authUser?.id}
            addresses={addresses}
            selectedAddressId={selectedAddressId}
            onSelectAddress={setSelectedAddressId}
            selectable={true}
          />

          {/* Section B — Order Items */}
          <section className="rounded-md border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-[#2c4152]" />
                <h2 className="text-base font-bold text-[#2c4152]">
                  Review Order Items ({cartItems.length})
                </h2>
              </div>
              <Link
                to="/cart"
                className="text-xs font-semibold text-[#866528] hover:underline"
              >
                Edit Items in Bag
              </Link>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {cartItems.map((item) => (
                <div key={item.key} className="flex gap-3.5 py-3.5 first:pt-0 last:pb-0">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-20 w-16 shrink-0 rounded-sm border border-slate-100 bg-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1 text-xs space-y-1">
                    <p className="font-bold uppercase tracking-wider text-[#866528]">{item.brand}</p>
                    <p className="truncate text-sm font-semibold text-[#2c4152]">{item.title}</p>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-slate-600">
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
                      <span>
                        Qty: <strong className="text-[#2c4152]">{item.quantity}</strong>
                      </span>
                      <span>Unit: {formatINR(item.price)}</span>
                    </div>
                  </div>
                  <div className="text-right text-sm font-bold text-[#2c4152]">
                    {formatINR(item.price * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Payment Method */}
          <PaymentMethodSection
            selectedMethod={paymentMethod}
            onSelectMethod={setPaymentMethod}
          />
        </div>

        {/* Section C — Price Details Sidebar */}
        <aside className="lg:col-span-4 lg:sticky lg:top-28">
          <div className="rounded-md border border-slate-200 bg-[#f8f9fa] p-5 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#2c4152]">
              Price Details
            </h2>

            {/* Coupon Code */}
            <div className="rounded-sm border border-slate-200 bg-white p-3">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#2c4152]">
                <Tag className="h-3.5 w-3.5 text-[#866528]" />
                <span>Promo Coupon</span>
              </p>

              {appliedCoupon ? (
                <div className="mt-2 flex items-center justify-between rounded-sm border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs text-emerald-800">
                  <span>
                    <strong>{appliedCoupon}</strong> ({summary.couponDetails?.label})
                  </span>
                  <button
                    type="button"
                    onClick={() => dispatch(removeCoupon())}
                    aria-label="Remove coupon"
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

            <dl className="space-y-2.5 border-t border-slate-200 pt-3 text-xs sm:text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>Total MRP</dt>
                <dd>{formatINR(summary.mrpTotal)}</dd>
              </div>
              {summary.bagDiscount > 0 && (
                <div className="flex justify-between font-medium text-emerald-700">
                  <dt>Product Discounts</dt>
                  <dd>- {formatINR(summary.bagDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-slate-700">
                <dt>Subtotal</dt>
                <dd className="font-semibold">{formatINR(summary.subtotal)}</dd>
              </div>
              {summary.couponDiscount > 0 && (
                <div className="flex justify-between font-medium text-emerald-700">
                  <dt>Coupon Discount ({appliedCoupon})</dt>
                  <dd>- {formatINR(summary.couponDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <dt>Delivery Charges</dt>
                <dd className={summary.deliveryFee === 0 ? 'font-semibold text-emerald-700' : ''}>
                  {summary.deliveryFee === 0 ? 'FREE' : formatINR(summary.deliveryFee)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-[#2c4152]">
                <dt>Final Payable Amount</dt>
                <dd>{formatINR(summary.total)}</dd>
              </div>
            </dl>

            {summary.totalSavings > 0 && (
              <div className="rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-center text-xs font-semibold text-emerald-800">
                Total Savings: {formatINR(summary.totalSavings)}
              </div>
            )}

            <Button
              type="button"
              variant="accent"
              size="lg"
              disabled={placingOrder || !selectedAddressId || !cartValidation.valid}
              onClick={handlePlaceOrder}
              className="w-full"
            >
              <Lock className="h-4 w-4" />
              {placingOrder ? 'Placing Order...' : `Place Order (${formatINR(summary.total)})`}
            </Button>

            {!selectedAddressId && (
              <p className="text-center text-[11px] font-medium text-amber-800">
                Add or select a delivery address to place your order.
              </p>
            )}
          </div>
        </aside>
      </div>
    </Container>
  );
}
