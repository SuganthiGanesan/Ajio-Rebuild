import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AlertTriangle, CheckCircle2, Package, ShoppingBag } from 'lucide-react';
import Container from '../components/common/Container';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import OrderStatusBadge from '../features/orders/OrderStatusBadge';
import OrderDetailViewCard from '../features/orders/OrderDetailViewCard';
import { selectAuthUser } from '../redux/slices/authSlice';
import { fetchUserOrderById } from '../services/orderService';
import { formatINR } from '../utils/currency';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const authUser = useSelector(selectAuthUser);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    if (!authUser?.id || !orderId) return undefined;

    setLoading(true);
    setError('');
    fetchUserOrderById(authUser.id, orderId)
      .then((data) => {
        if (!active) return;
        setOrder(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || 'Unable to load order confirmation.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authUser?.id, orderId]);

  if (loading) {
    return (
      <Container className="py-16 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#2c4152]" />
        <p className="mt-3 text-xs font-medium text-slate-600">
          Loading your verified order confirmation...
        </p>
      </Container>
    );
  }

  if (error || !order) {
    return (
      <Container className="py-12">
        <div className="mx-auto max-w-lg rounded-md border border-red-200 bg-red-50 p-6 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-700" />
          <h1 className="mt-3 text-lg font-bold text-red-900">Order Unavailable</h1>
          <p className="mt-1.5 text-xs text-red-800">{error || 'Order record could not be found.'}</p>
          <div className="mt-5 flex justify-center gap-3">
            <Link to="/orders">
              <Button variant="primary" size="sm">
                View My Orders
              </Button>
            </Link>
            <Link to="/products">
              <Button variant="outline" size="sm">
                Continue Shopping
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    );
  }

  const orderDate = new Date(order.created_at).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <Container className="py-8 sm:py-10">
      <Breadcrumbs items={[{ label: 'My Orders', href: '/orders' }, { label: 'Order Confirmation' }]} />

      {/* Confirmation Hero Card */}
      <div className="mt-4 rounded-md border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8 text-center">
        <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h1 className="mt-3 text-xl sm:text-2xl font-bold text-[#2c4152]">
          Thank You! Your Order Has Been Placed
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-600">
          We have recorded your order details cleanly under your AJIO account.
        </p>

        <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-4 rounded-sm border border-emerald-200 bg-white px-5 py-3 text-xs">
          <div>
            <span className="text-slate-500">Order Number:</span>{' '}
            <strong className="text-[#2c4152]">{order.order_number}</strong>
          </div>
          <div>
            <span className="text-slate-500">Date:</span>{' '}
            <strong className="text-[#2c4152]">{orderDate}</strong>
          </div>
          <div>
            <span className="text-slate-500">Total:</span>{' '}
            <strong className="text-[#2c4152]">{formatINR(order.total_amount)}</strong>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to={`/orders/${order.id}`}>
            <Button variant="primary" size="md">
              <Package className="h-4 w-4" />
              View Order Details
            </Button>
          </Link>
          <Link to="/orders">
            <Button variant="outline" size="md">
              View My Orders
            </Button>
          </Link>
          <Link to="/products">
            <Button variant="outline" size="md">
              <ShoppingBag className="h-4 w-4" />
              Continue Shopping
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <OrderDetailViewCard order={order} />
      </div>
    </Container>
  );
}
