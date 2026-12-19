import { isSupabaseConfigured, supabase } from './supabaseClient';

function makeCartKey(productId, size, color) {
  return `${productId}__${size || 'default'}__${color || 'default'}`;
}

function mapDbRowToCartItem(row) {
  const size = row.size === 'default' ? null : row.size;
  const color = row.color === 'default' ? null : row.color;
  return {
    key: makeCartKey(row.product_id, size, color),
    productId: row.product_id,
    slug: row.product_slug,
    brand: row.brand || '',
    title: row.title,
    image: row.image_url || '',
    price: Number(row.unit_price),
    mrp: row.mrp != null ? Number(row.mrp) : Number(row.unit_price),
    size,
    color,
    quantity: row.quantity,
    maxStock: row.max_stock ?? 10,
  };
}

function mapCartItemToDbRow(userId, item) {
  return {
    user_id: userId,
    product_id: item.productId,
    product_slug: item.slug,
    brand: item.brand || '',
    title: item.title,
    image_url: item.image || '',
    unit_price: item.price,
    mrp: item.mrp ?? item.price,
    size: item.size || 'default',
    color: item.color || 'default',
    quantity: item.quantity,
    max_stock: item.maxStock ?? 10,
  };
}

export async function fetchRemoteCart(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return [];
  const { data, error } = await supabase
    .from('cart_items')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []).map(mapDbRowToCartItem);
}

export async function upsertRemoteCartItem(userId, item) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const row = mapCartItemToDbRow(userId, item);
  const { error } = await supabase
    .from('cart_items')
    .upsert(row, { onConflict: 'user_id,product_id,size,color' });
  if (error) throw error;
}

export async function removeRemoteCartItem(userId, item) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', item.productId)
    .eq('size', item.size || 'default')
    .eq('color', item.color || 'default');
  if (error) throw error;
}

export async function clearRemoteCart(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error } = await supabase.from('cart_items').delete().eq('user_id', userId);
  if (error) throw error;
}

/**
 * Merges guest localStorage cart items with authenticated user's Supabase cart_items.
 * Preserves distinct size/colour variants and combines quantities capped by maxStock.
 */
export async function mergeGuestCartWithRemote(userId, guestItems = []) {
  if (!isSupabaseConfigured || !supabase || !userId) return guestItems;

  const remoteItems = await fetchRemoteCart(userId);
  if (!guestItems || guestItems.length === 0) {
    return remoteItems;
  }

  const mergedMap = new Map();
  for (const item of remoteItems) {
    mergedMap.set(item.key, { ...item });
  }

  for (const guest of guestItems) {
    const existing = mergedMap.get(guest.key);
    const maxStock = guest.maxStock ?? existing?.maxStock ?? 10;
    if (existing) {
      existing.quantity = Math.min(maxStock, existing.quantity + guest.quantity);
    } else {
      mergedMap.set(guest.key, {
        ...guest,
        quantity: Math.min(maxStock, Math.max(1, guest.quantity)),
      });
    }
  }

  const rowsToUpsert = Array.from(mergedMap.values()).map((item) =>
    mapCartItemToDbRow(userId, item)
  );

  if (rowsToUpsert.length > 0) {
    const { error } = await supabase
      .from('cart_items')
      .upsert(rowsToUpsert, { onConflict: 'user_id,product_id,size,color' });
    if (error) throw error;
  }

  return fetchRemoteCart(userId);
}
