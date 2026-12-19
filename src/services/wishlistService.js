import { isSupabaseConfigured, supabase } from './supabaseClient';

export async function fetchRemoteWishlist(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return [];
  const { data, error } = await supabase
    .from('wishlist_items')
    .select('product_id')
    .eq('user_id', userId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []).map((row) => row.product_id);
}

export async function addRemoteWishlistItem(userId, productId) {
  if (!isSupabaseConfigured || !supabase || !userId || !productId) return;
  const { error } = await supabase
    .from('wishlist_items')
    .upsert({ user_id: userId, product_id: productId }, { onConflict: 'user_id,product_id' });
  if (error) throw error;
}

export async function removeRemoteWishlistItem(userId, productId) {
  if (!isSupabaseConfigured || !supabase || !userId || !productId) return;
  const { error } = await supabase
    .from('wishlist_items')
    .delete()
    .eq('user_id', userId)
    .eq('product_id', productId);
  if (error) throw error;
}

export async function clearRemoteWishlist(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error } = await supabase.from('wishlist_items').delete().eq('user_id', userId);
  if (error) throw error;
}

/**
 * Merges guest localStorage wishlist IDs with authenticated user's Supabase wishlist_items.
 */
export async function mergeGuestWishlistWithRemote(userId, guestProductIds = []) {
  if (!isSupabaseConfigured || !supabase || !userId) return guestProductIds;

  const remoteIds = await fetchRemoteWishlist(userId);
  const newGuestIds = (guestProductIds || []).filter((id) => id && !remoteIds.includes(id));

  if (newGuestIds.length > 0) {
    const rows = newGuestIds.map((product_id) => ({ user_id: userId, product_id }));
    const { error } = await supabase
      .from('wishlist_items')
      .upsert(rows, { onConflict: 'user_id,product_id' });
    if (error) throw error;
  }

  return fetchRemoteWishlist(userId);
}
