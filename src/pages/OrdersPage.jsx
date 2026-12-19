import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AlertTriangle, ChevronRight, Package, RefreshCw } from 'lucide-react';
import Container from '../components/common/Container';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import OrderStatusBadge from '../features/orders/OrderStatusBadge';
import { selectAuthUser } from '../redux/slices/authSlice';
import { fetchUserOrders, getPaymentMethodLabel } from '../services/orderService';
import { formatINR } from '../utils/currency';

export default function OrdersPage() {
  const authUser = useSelector(selectAuthUser);

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadOrders = useCallback(async () => {
    if (!authUser?.id) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchUserOrders(authUser.id);
      setOrders(data);
    } catch (err) {
      setError(err?.message || 'Unable to load your orders right now.');
    } finally {
      setLoading(false);
    }
  }, [authUser?.id]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  return (
    <Container className="py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'My Account', href: '/profile' }, { label: 'My Orders' }]} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#2c4152]">My Orders</h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Track order status, inspect past purchases, or manage eligible cancellations.
          </p>
        </div>

        <Link to="/products">
          <Button variant="outline" size="sm">
            Continue Shopping
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#2c4152]" />
          <p className="mt-3 text-xs font-medium text-slate-600">Fetching your orders...</p>
        </div>
      ) : error ? (
        <div className="mt-6 rounded-md border border-red-200 bg-red-50 p-6 text-center">
          <AlertTriangle className="mx-auto h-7 w-7 text-red-700" />
          <p className="mt-2 text-xs font-medium text-red-800">{error}</p>
          <Button variant="outline" size="sm" onClick={loadOrders} className="mt-4">
            <RefreshCw className="h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-6 rounded-lg border border-slate-200 bg-[#f8f9fa] px-6 py-16 text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#2c4152] shadow-xs">
            <Package className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-[#2c4152]">No Orders Placed Yet</h2>
          <p className="mt-1.5 mx-auto max-w-md text-xs sm:text-sm text-slate-600">
            Once you complete a checkout, your order confirmations and status history will appear here.
          </p>
          <Link to="/products" className="mt-6 inline-block">
            <Button variant="primary" size="md">
              Start Shopping
            </Button>
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const items = Array.isArray(order.order_items) ? order.order_items : [];
            const totalUnits = items.reduce((sum, entry) => sum + Number(entry.quantity || 0), 0);
            const orderDate = new Date(order.created_at).toLocaleDateString('en-IN', {
              dateStyle: 'medium',
            });

            return (
              <article
                key={order.id}
                className="rounded-md border border-slate-200 bg-white p-5 transition-shadow hover:shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
                    <div>
                      <span className="text-slate-500">Order # </span>
                      <strong className="text-[#2c4152]">{order.order_number}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Placed on </span>
                      <strong className="text-[#2c4152]">{orderDate}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Payment: </span>
                      <strong className="text-[#2c4152]">
                        {getPaymentMethodLabel(order.payment_method)}
                      </strong>
                    </div>
                  </div>

                  <OrderStatusBadge status={order.status} />
                </div>

                <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 overflow-x-auto">
                    {items.slice(0, 4).map((item) => (
                      <img
                        key={item.id}
                        src={item.image_url}
                        alt={item.title}
                        title={item.title}
                        className="h-16 w-12 shrink-0 rounded-sm border border-slate-200 bg-slate-100 object-cover"
                      />
                    ))}
                    {items.length > 4 && (
                      <span className="inline-flex h-16 w-12 shrink-0 items-center justify-center rounded-sm border border-slate-200 bg-slate-50 text-xs font-bold text-[#2c4152]">
                        +{items.length - 4}
                      </span>
                    )}
                    <div className="text-xs text-slate-600 pl-1">
                      <p className="font-semibold text-[#2c4152]">
                        {totalUnits} {totalUnits === 1 ? 'item' : 'items'}
                      </p>
                      <p className="mt-0.5 text-sm font-bold text-[#2c4152]">
                        {formatINR(order.total_amount)}
                      </p>
                    </div>
                  </div>

                  <Link to={`/orders/${order.id}`} className="shrink-0">
                    <Button variant="outline" size="sm">
                      View Details
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Container>
  );
}
