import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/currency';
import { getPaymentMethodLabel, getPaymentStatusLabel } from '../../services/orderService';

export default function OrderDetailViewCard({ order }) {
  if (!order) return null;

  const addr = order.shipping_address || {};
  const items = Array.isArray(order.order_items) ? order.order_items : [];
  const mrpTotal = Number(order.mrp_total || order.subtotal || 0);
  const bagDiscount = Number(order.bag_discount || 0);
  const couponDiscount = Number(order.coupon_discount || 0);
  const deliveryFee = Number(order.delivery_fee || 0);
  const totalAmount = Number(order.total_amount || 0);
  const totalSavings = Number(order.discount_total || bagDiscount + couponDiscount);

  return (
    <div className="space-y-6">
      {/* Ordered Products */}
      <section className="rounded-md border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="border-b border-slate-100 pb-3 text-base font-bold text-[#2c4152]">
          Ordered Items ({items.length})
        </h2>

        <div className="mt-4 divide-y divide-slate-100">
          {items.map((item) => {
            const lineTotal =
              Number(item.line_total) || Number(item.unit_price) * Number(item.quantity);
            const productLink = item.product_slug ? `/product/${item.product_slug}` : '/products';

            return (
              <div key={item.id} className="flex gap-4 py-3.5 first:pt-0 last:pb-0">
                <Link
                  to={productLink}
                  className="h-20 w-16 shrink-0 overflow-hidden rounded-sm border border-slate-200 bg-slate-100"
                >
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-[#2c4152]">
                      {item.brand || 'AJIO'}
                    </div>
                  )}
                </Link>

                <div className="min-w-0 flex-1 space-y-1 text-xs">
                  {item.brand && (
                    <p className="font-bold uppercase tracking-wider text-[#866528]">{item.brand}</p>
                  )}
                  <Link
                    to={productLink}
                    className="block truncate text-sm font-semibold text-[#2c4152] hover:underline"
                  >
                    {item.title}
                  </Link>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-600">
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
                    <span>Unit Price: {formatINR(item.unit_price)}</span>
                  </div>
                </div>

                <div className="text-right text-sm font-bold text-[#2c4152]">
                  {formatINR(lineTotal)}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Delivery Address, Payment Info & Price Breakdown */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="rounded-md border border-slate-200 bg-white p-5 space-y-4">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2c4152]">
              Delivery Address
            </h3>
            <div className="mt-2 space-y-1 text-xs text-slate-700">
              <p className="font-bold text-[#2c4152]">
                {addr.full_name}{' '}
                {addr.address_type && (
                  <span className="ml-1 rounded-sm bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase">
                    {addr.address_type}
                  </span>
                )}
              </p>
              <p>{addr.address_line1}</p>
              {addr.address_line2 && <p>{addr.address_line2}</p>}
              <p>
                {addr.city}, {addr.state} - <strong>{addr.pincode}</strong>
              </p>
              <p className="pt-1 font-medium text-[#2c4152]">Phone: {addr.phone}</p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2c4152]">
              Payment Details
            </h3>
            <dl className="mt-2 space-y-1.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-600">Method</dt>
                <dd className="font-semibold text-[#2c4152]">
                  {getPaymentMethodLabel(order.payment_method)}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-600">Payment Status</dt>
                <dd className="font-semibold text-[#2c4152]">
                  {getPaymentStatusLabel(order.payment_status)}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="rounded-md border border-slate-200 bg-[#f8f9fa] p-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#2c4152]">
            Price Breakdown
          </h3>
          <dl className="mt-3 space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between text-slate-600">
              <dt>Bag Total (MRP)</dt>
              <dd>{formatINR(mrpTotal)}</dd>
            </div>
            {bagDiscount > 0 && (
              <div className="flex justify-between font-medium text-emerald-700">
                <dt>Product Discount</dt>
                <dd>- {formatINR(bagDiscount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-slate-700">
              <dt>Subtotal</dt>
              <dd className="font-semibold">{formatINR(order.subtotal)}</dd>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between font-medium text-emerald-700">
                <dt>Coupon Discount {order.coupon_code ? `(${order.coupon_code})` : ''}</dt>
                <dd>- {formatINR(couponDiscount)}</dd>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <dt>Delivery Charges</dt>
              <dd className={deliveryFee === 0 ? 'font-semibold text-emerald-700' : ''}>
                {deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-bold text-[#2c4152]">
              <dt>Total Paid / Payable</dt>
              <dd>{formatINR(totalAmount)}</dd>
            </div>
          </dl>

          {totalSavings > 0 && (
            <p className="mt-3 rounded-sm border border-emerald-200 bg-emerald-50 px-3 py-2 text-center text-xs font-semibold text-emerald-800">
              Total savings on this order: {formatINR(totalSavings)}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
