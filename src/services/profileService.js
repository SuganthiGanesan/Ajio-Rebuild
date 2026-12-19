import { isSupabaseConfigured, supabase } from './supabaseClient';

const ALLOWED_ADDRESS_TYPES = new Set(['Home', 'Work', 'Other']);

function normalizeAddressPayload(address) {
  const addressType = ALLOWED_ADDRESS_TYPES.has(address.address_type)
    ? address.address_type
    : 'Home';

  return {
    full_name: address.full_name.trim(),
    phone: address.phone.trim(),
    address_line1: address.address_line1.trim(),
    address_line2: address.address_line2?.trim() || null,
    city: address.city.trim(),
    state: address.state.trim(),
    pincode: address.pincode.trim(),
    address_type: addressType,
    is_default: Boolean(address.is_default),
  };
}

function mapSupabaseAddressError(error) {
  if (!error) return error;
  if (error.code === '42703' && String(error.message || '').includes('address_type')) {
    return new Error(
      'Database column "address_type" is missing. Please run supabase/migrations/stage11_checkout_orders.sql in your Supabase SQL Editor.'
    );
  }
  return error;
}

export async function fetchUserProfile(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function ensureUserProfile(user) {
  if (!isSupabaseConfigured || !supabase || !user?.id) return null;
  const payload = {
    id: user.id,
    email: user.email || '',
    full_name: user.user_metadata?.full_name || '',
  };
  const { data, error } = await supabase
    .from('profiles')
    .upsert(payload, { onConflict: 'id', ignoreDuplicates: true })
    .select('*')
    .maybeSingle();
  if (error) throw error;
  return data || fetchUserProfile(user.id);
}

export async function updateUserProfile(userId, updates) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;
  const payload = {
    full_name: updates.full_name?.trim() ?? '',
    phone: updates.phone?.trim() ?? '',
  };
  const { data, error } = await supabase
    .from('profiles')
    .update(payload)
    .eq('id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function fetchUserAddresses(userId) {
  if (!isSupabaseConfigured || !supabase || !userId) return [];
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function createUserAddress(userId, address) {
  if (!isSupabaseConfigured || !supabase || !userId) return null;
  const payload = normalizeAddressPayload(address);

  if (payload.is_default) {
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', userId)
      .eq('is_default', true);
  }

  const { data, error } = await supabase
    .from('addresses')
    .insert({
      user_id: userId,
      ...payload,
    })
    .select('*')
    .single();
  if (error) throw mapSupabaseAddressError(error);
  return data;
}

export async function updateUserAddress(userId, addressId, address) {
  if (!isSupabaseConfigured || !supabase || !userId || !addressId) return null;
  const payload = normalizeAddressPayload(address);

  if (payload.is_default) {
    await supabase
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', userId)
      .eq('is_default', true)
      .neq('id', addressId);
  }

  const { data, error } = await supabase
    .from('addresses')
    .update(payload)
    .eq('id', addressId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw mapSupabaseAddressError(error);
  return data;
}

export async function setDefaultUserAddress(userId, addressId) {
  if (!isSupabaseConfigured || !supabase || !userId || !addressId) return null;

  const { error: clearErr } = await supabase
    .from('addresses')
    .update({ is_default: false })
    .eq('user_id', userId)
    .eq('is_default', true);
  if (clearErr) throw clearErr;

  const { data, error } = await supabase
    .from('addresses')
    .update({ is_default: true })
    .eq('id', addressId)
    .eq('user_id', userId)
    .select('*')
    .single();
  if (error) throw error;
  return data;
}

export async function deleteUserAddress(userId, addressId) {
  if (!isSupabaseConfigured || !supabase || !userId) return;
  const { error } = await supabase
    .from('addresses')
    .delete()
    .eq('id', addressId)
    .eq('user_id', userId);
  if (error) throw error;
}
