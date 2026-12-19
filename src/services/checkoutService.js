import { isSupabaseConfigured, supabase } from './supabaseClient';
import { getAllProducts } from './catalogService';
import { fetchRemoteCart, upsertRemoteCartItem } from './cartService';

export const PAYMENT_METHODS = [
  {
    id: 'cod',
    label: 'Cash on Delivery (COD)',
    description: 'Pay in cash or UPI when your order is delivered.',
    badge: 'Pay at Doorstep',
  },
  {
    id: 'simulated_online',
    label: 'Simulated Online Payment (Demo)',
    description:
      'Simulates selecting online payment for challenge testing. No payment gateway is connected and your order remains marked unpaid/simulated.',
    badge: 'Simulated Only — Not Charged',
  },
];

export function validateAddressPayload(address) {
  const fullName = String(address?.full_name || '').trim();
  const rawPhone = String(address?.phone || '').trim();
  const digitsPhone = rawPhone.replace(/\D/g, '');
  const normalizedPhone =
    digitsPhone.length === 12 && digitsPhone.startsWith('91')
      ? digitsPhone.slice(2)
      : digitsPhone;
  const line1 = String(address?.address_line1 || '').trim();
  const city = String(address?.city || '').trim();
  const state = String(address?.state || '').trim();
  const pincode = String(address?.pincode || '').trim();
  const addressType = address?.address_type || 'Home';

  if (fullName.length < 2) {
    return 'Please enter recipient full name (at least 2 characters).';
  }
  if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
    return 'Please enter a valid 10-digit Indian mobile number.';
  }
  if (line1.length < 5) {
    return 'Please enter complete house/building and street details.';
  }
  if (city.length < 2) {
    return 'Please enter a valid city name.';
  }
  if (state.length < 2) {
    return 'Please enter a valid state name.';
  }
  if (!/^\d{6}$/.test(pincode)) {
    return 'Please enter a valid 6-digit PIN code.';
  }
  if (!['Home', 'Work', 'Other'].includes(addressType)) {
    return 'Please choose a valid address type (Home, Work, or Other).';
  }
  return '';
}

export function validateCartBeforeCheckout(cartItems = []) {
  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    return {
      valid: false,
      message: 'Your shopping bag is empty. Add items before checking out.',
      itemIssues: [],
    };
  }

  const allProducts = getAllProducts();
  const itemIssues = [];

  for (const item of cartItems) {
    const product = allProducts.find((p) => p.id === item.productId);
    if (!product) {
      itemIssues.push(`${item.title} is no longer available in the catalog.`);
      continue;
    }

    const stock = item.size ? product.sizeStock?.[item.size] ?? 0 : 1;
    if (stock <= 0) {
      itemIssues.push(`${item.title} (${item.size || 'Default'}) is out of stock.`);
    } else if (item.quantity > stock) {
      itemIssues.push(
        `Only ${stock} unit(s) of ${item.title} (${item.size || 'Default'}) left in stock.`
      );
    }
  }

  return {
    valid: itemIssues.length === 0,
    message: itemIssues[0] || '',
    itemIssues,
  };
}

function formatCheckoutRpcError(error) {
  const code = error?.code || '';
  const msg = String(error?.message || 'Unable to place your order.');

  if (code === '42883' || msg.includes('place_order_from_cart')) {
    return new Error(
      'Database checkout RPC is missing. Please run supabase/migrations/stage11_checkout_orders.sql in your Supabase SQL Editor.'
    );
  }
  if (code === 'PGRST301' || msg.toLowerCase().includes('jwt') || msg.toLowerCase().includes('authentication required')) {
    return new Error('Your session has expired or is invalid. Please sign in again.');
  }
  return new Error(msg);
}

/**
 * Ensures authenticated user's Supabase cart_items matches Redux state, then invokes
 * atomic server-side transaction RPC place_order_from_cart.
 */
export async function placeOrderTransaction({
  userId,
  addressId,
  paymentMethod,
  appliedCoupon,
  idempotencyKey,
  cartItems,
}) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Check your .env.local credentials.');
  }
  if (!userId) {
    throw new Error('Authentication required. Please sign in to place an order.');
  }
  if (!addressId) {
    throw new Error('Please select a delivery address before placing your order.');
  }

  const cartValidation = validateCartBeforeCheckout(cartItems);
  if (!cartValidation.valid) {
    throw new Error(cartValidation.message);
  }

  // Ensure DB cart_items reflects current session items before running atomic SQL RPC
  const remoteItems = await fetchRemoteCart(userId);
  const remoteMap = new Map(remoteItems.map((entry) => [entry.key, entry.quantity]));
  const needsSync =
    remoteItems.length !== cartItems.length ||
    cartItems.some((item) => remoteMap.get(item.key) !== item.quantity);

  if (needsSync) {
    for (const item of cartItems) {
      await upsertRemoteCartItem(userId, item);
    }
  }

  const { data, error } = await supabase.rpc('place_order_from_cart', {
    p_address_id: addressId,
    p_payment_method: paymentMethod,
    p_coupon_code: appliedCoupon || null,
    p_idempotency_key: idempotencyKey || null,
  });

  if (error) {
    throw formatCheckoutRpcError(error);
  }

  return data;
}
