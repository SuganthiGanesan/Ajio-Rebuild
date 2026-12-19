import { isSupabaseConfigured, supabase } from './supabaseClient';

export const ORDER_STATUS_STEPS = ['Placed', 'Processing', 'Shipped', 'Delivered'];

export function getPaymentMethodLabel(method) {
  if (method === 'simulated_online') return 'Simulated Online Payment (Demo)';
  return 'Cash on Delivery (COD)';
}

export function getPaymentStatusLabel(status) {
  if (status === 'simulated_unpaid') return 'Simulated — Not Charged / Unpaid';
  return 'Pending (Pay on Delivery)';
}

export function canCancelOrder(status) {
  return status === 'Placed' || status === 'Processing';
}

export async function fetchUserOrders(userId) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  if (!userId) {
    throw new Error('Authentication required.');
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function fetchUserOrderById(userId, orderId) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  if (!userId || !orderId) {
    throw new Error('Order ID and user authentication are required.');
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', orderId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    if (error.code === '22P02') {
      throw new Error('Invalid order identifier.');
    }
    throw error;
  }

  if (!data) {
    throw new Error('Order not found or you do not have permission to access it.');
  }

  return data;
}

export async function cancelOrderById(orderId) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured.');
  }
  if (!orderId) {
    throw new Error('Order ID is required.');
  }

  const { data, error } = await supabase.rpc('cancel_user_order', {
    p_order_id: orderId,
  });

  if (error) {
    if (error.code === '42883') {
      throw new Error(
        'Order cancellation RPC is missing. Run supabase/migrations/stage11_checkout_orders.sql first.'
      );
    }
    throw new Error(error.message || 'Unable to cancel this order.');
  }

  return data;
}
