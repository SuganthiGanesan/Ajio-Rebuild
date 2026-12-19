import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AlertTriangle, ArrowLeft, XCircle } from 'lucide-react';
import Container from '../components/common/Container';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import OrderStatusBadge from '../features/orders/OrderStatusBadge';
import OrderProgressTracker from '../features/orders/OrderProgressTracker';
import OrderDetailViewCard from '../features/orders/OrderDetailViewCard';
import { selectAuthUser } from '../redux/slices/authSlice';
import {
  canCancelOrder,
  cancelOrderById,
  fetchUserOrderById,
} from '../services/orderService';

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const authUser = useSelector(selectAuthUser);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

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
        setError(err?.message || 'Unable to load order details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authUser?.id, orderId]);

  const handleCancelOrder = async () => {
    if (!order || !canCancelOrder(order.status)) return;
    setCancelling(true);
    setCancelError('');

    try {
      const updated = await cancelOrderById(order.id);
      setOrder((prev) => (prev ? { ...prev, ...updated } : updated));
    } catch (err) {
      setCancelError(err?.message || 'Could not cancel this order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <Container className="py-16 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#2c4152]" />
        <p className="mt-3 text-xs font-medium text-slate-600">Loading order details...</p>
      </Container>
    );
  }

  if (error || !order) {
    return (
      <Container className="py-12">
        <div className="mx-auto max-w-lg rounded-md border border-red-200 bg-red-50 p-6 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-700" />
          <h1 className="mt-3 text-lg font-bold text-red-900">Order Access Denied or Not Found</h1>
          <p className="mt-1.5 text-xs text-red-800">{error || 'Order could not be loaded.'}</p>
          <Link to="/orders" className="mt-5 inline-block">
            <Button variant="primary" size="sm">
              Back to My Orders
            </Button>
          </Link>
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
      <Breadcrumbs
        items={[
          { label: 'My Orders', href: '/orders' },
          { label: order.order_number },
        ]}
      />

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold text-[#2c4152]">
              Order {order.order_number}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-xs text-slate-500">Placed on {orderDate}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {canCancelOrder(order.status) && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={cancelling}
              onClick={handleCancelOrder}
              className="border-red-300 text-red-700 hover:bg-red-50"
            >
              <XCircle className="h-3.5 w-3.5" />
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </Button>
          )}
          <Link to="/orders">
            <Button variant="outline" size="sm">
              <ArrowLeft className="h-3.5 w-3.5" />
              All Orders
            </Button>
          </Link>
        </div>
      </div>

      {cancelError && (
        <div
          role="alert"
          className="mt-4 rounded-sm border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-800"
        >
          {cancelError}
        </div>
      )}

      {/* Order Progress Tracker */}
      <section className="mt-6 rounded-md border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#2c4152]">
          Order Status Timeline
        </h2>
        <OrderProgressTracker status={order.status} />
      </section>

      <div className="mt-6">
        <OrderDetailViewCard order={order} />
      </div>
    </Container>
  );
}
