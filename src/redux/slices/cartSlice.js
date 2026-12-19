import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import * as cartService from '../../services/cartService';
import { waitForAuthSync } from '../../hooks/useAuthSync';

export const CART_STORAGE_KEY = 'ajio_rebuilt_cart_v1';
const COUPON_STORAGE_KEY = 'ajio_rebuilt_coupon_v1';

const AVAILABLE_COUPONS = {
  NEW30: { code: 'NEW30', rate: 0.3, minOrder: 1499, maxDiscount: 1000, label: '30% off up to ₹1,000' },
  AJIO10: { code: 'AJIO10', rate: 0.1, minOrder: 999, maxDiscount: 500, label: '10% off up to ₹500' },
};

export function loadGuestCartFromStorage() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCartToStorage(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearGuestCartStorage() {
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function loadCouponFromStorage() {
  try {
    const raw = localStorage.getItem(COUPON_STORAGE_KEY);
    return raw && AVAILABLE_COUPONS[raw] ? raw : null;
  } catch {
    return null;
  }
}

function saveCouponToStorage(code) {
  try {
    if (code) {
      localStorage.setItem(COUPON_STORAGE_KEY, code);
    } else {
      localStorage.removeItem(COUPON_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function makeCartKey(productId, size, color) {
  return `${productId}__${size || 'default'}__${color || 'default'}`;
}

function computeUpsertedItem(items, incoming) {
  const {
    productId,
    slug,
    brand,
    title,
    image,
    price,
    mrp,
    size,
    color,
    quantity = 1,
    maxStock = 10,
  } = incoming;
  const key = makeCartKey(productId, size, color);
  const existing = items.find((item) => item.key === key);

  if (existing) {
    return {
      ...existing,
      quantity: Math.min(maxStock, existing.quantity + quantity),
      maxStock,
    };
  }
  return {
    key,
    productId,
    slug,
    brand,
    title,
    image,
    price,
    mrp: mrp ?? price,
    size,
    color,
    quantity: Math.min(maxStock, Math.max(1, quantity)),
    maxStock,
  };
}

function upsertCartItem(items, incoming) {
  const next = computeUpsertedItem(items, incoming);
  const idx = items.findIndex((item) => item.key === next.key);
  if (idx >= 0) {
    items[idx] = next;
  } else {
    items.push(next);
  }
}

export const addItemToCart = createAsyncThunk(
  'cart/addItemToCart',
  async (incoming, { dispatch, getState, rejectWithValue }) => {
    const user = getState().auth?.user;
    if (user && isSupabaseConfigured) {
      try {
        await waitForAuthSync();
        const currentUser = getState().auth?.user;
        if (!currentUser) {
          dispatch(addToCart({ ...incoming, _persistLocal: true }));
          return null;
        }
        const nextItem = computeUpsertedItem(getState().cart.items, incoming);
        await cartService.upsertRemoteCartItem(currentUser.id, nextItem);
        dispatch(addToCart({ ...incoming, _persistLocal: false }));
        return nextItem;
      } catch (err) {
        return rejectWithValue(err?.message || 'Failed to save item to your cloud bag.');
      }
    }

    dispatch(addToCart({ ...incoming, _persistLocal: true }));
    return null;
  }
);

export const updateItemQuantityInCart = createAsyncThunk(
  'cart/updateItemQuantityInCart',
  async ({ key, quantity }, { dispatch, getState, rejectWithValue }) => {
    const user = getState().auth?.user;
    const prevItem = getState().cart.items.find((entry) => entry.key === key);
    if (!prevItem) return null;

    if (user && isSupabaseConfigured) {
      try {
        await waitForAuthSync();
        if (quantity <= 0) {
          await cartService.removeRemoteCartItem(user.id, prevItem);
        } else {
          const nextItem = {
            ...prevItem,
            quantity: Math.min(prevItem.maxStock ?? 10, quantity),
          };
          await cartService.upsertRemoteCartItem(user.id, nextItem);
        }
        dispatch(updateCartQuantity({ key, quantity, _persistLocal: false }));
        return { key, quantity };
      } catch (err) {
        return rejectWithValue(err?.message || 'Failed to update bag item quantity in cloud.');
      }
    }

    dispatch(updateCartQuantity({ key, quantity, _persistLocal: true }));
    return { key, quantity };
  }
);

export const removeItemFromCart = createAsyncThunk(
  'cart/removeItemFromCart',
  async (key, { dispatch, getState, rejectWithValue }) => {
    const user = getState().auth?.user;
    const prevItem = getState().cart.items.find((entry) => entry.key === key);

    if (user && isSupabaseConfigured && prevItem) {
      try {
        await waitForAuthSync();
        await cartService.removeRemoteCartItem(user.id, prevItem);
        dispatch(removeFromCart({ key, _persistLocal: false }));
        return key;
      } catch (err) {
        return rejectWithValue(err?.message || 'Failed to remove item from your cloud bag.');
      }
    }

    dispatch(removeFromCart({ key, _persistLocal: true }));
    return key;
  }
);

export const clearAllCartItems = createAsyncThunk(
  'cart/clearAllCartItems',
  async (_, { dispatch, getState, rejectWithValue }) => {
    const user = getState().auth?.user;

    if (user && isSupabaseConfigured) {
      try {
        await waitForAuthSync();
        await cartService.clearRemoteCart(user.id);
        dispatch(clearCart({ _persistLocal: false }));
        return true;
      } catch (err) {
        return rejectWithValue(err?.message || 'Failed to clear your cloud bag.');
      }
    }

    dispatch(clearCart({ _persistLocal: true }));
    return true;
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: loadGuestCartFromStorage(),
    appliedCoupon: loadCouponFromStorage(),
    couponError: null,
    syncError: null,
  },
  reducers: {
    addToCart(state, action) {
      const { _persistLocal = true, ...itemPayload } = action.payload || {};
      upsertCartItem(state.items, itemPayload);
      state.syncError = null;
      if (_persistLocal) {
        saveCartToStorage(state.items);
      }
    },
    addMultipleToCart(state, action) {
      const entries = Array.isArray(action.payload) ? action.payload : [];
      for (const entry of entries) {
        upsertCartItem(state.items, entry);
      }
      saveCartToStorage(state.items);
    },
    updateCartQuantity(state, action) {
      const { key, quantity, _persistLocal = true } = action.payload;
      const item = state.items.find((entry) => entry.key === key);
      if (!item) return;
      if (quantity <= 0) {
        state.items = state.items.filter((entry) => entry.key !== key);
      } else {
        item.quantity = Math.min(item.maxStock ?? 10, quantity);
      }
      state.syncError = null;
      if (_persistLocal) {
        saveCartToStorage(state.items);
      }
    },
    removeFromCart(state, action) {
      const payload = action.payload;
      const key = typeof payload === 'object' ? payload.key : payload;
      const _persistLocal = typeof payload === 'object' ? payload._persistLocal ?? true : true;
      state.items = state.items.filter((entry) => entry.key !== key);
      state.syncError = null;
      if (state.items.length === 0) {
        state.appliedCoupon = null;
        state.couponError = null;
        saveCouponToStorage(null);
      }
      if (_persistLocal) {
        saveCartToStorage(state.items);
      }
    },
    clearCart(state, action) {
      const _persistLocal = action.payload?._persistLocal ?? true;
      state.items = [];
      state.appliedCoupon = null;
      state.couponError = null;
      state.syncError = null;
      if (_persistLocal) {
        saveCartToStorage(state.items);
      }
      saveCouponToStorage(null);
    },
    setCartFromRemote(state, action) {
      state.items = Array.isArray(action.payload) ? action.payload : [];
      state.syncError = null;
    },
    resetCartOnLogout(state) {
      state.items = [];
      state.appliedCoupon = null;
      state.couponError = null;
      state.syncError = null;
      saveCouponToStorage(null);
    },
    clearCartSyncError(state) {
      state.syncError = null;
    },
    applyCoupon(state, action) {
      const code = String(action.payload || '').trim().toUpperCase();
      const coupon = AVAILABLE_COUPONS[code];
      if (!coupon) {
        state.couponError = `Invalid coupon "${code}". Try NEW30 or AJIO10.`;
        return;
      }
      const subtotal = state.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
      if (subtotal < coupon.minOrder) {
        state.couponError = `Add ₹${coupon.minOrder - subtotal} more to apply ${code}.`;
        return;
      }
      state.appliedCoupon = code;
      state.couponError = null;
      saveCouponToStorage(code);
    },
    removeCoupon(state) {
      state.appliedCoupon = null;
      state.couponError = null;
      saveCouponToStorage(null);
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(
        (action) => action.type === 'auth/signOut/fulfilled',
        (state) => {
          state.items = [];
          state.appliedCoupon = null;
          state.couponError = null;
          state.syncError = null;
          saveCouponToStorage(null);
        }
      )
      .addMatcher(
        (action) => action.type.startsWith('cart/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.syncError = action.payload || action.error?.message || 'Cart sync failed.';
        }
      );
  },
});

export const {
  addToCart,
  addMultipleToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
  setCartFromRemote,
  resetCartOnLogout,
  clearCartSyncError,
  applyCoupon,
  removeCoupon,
} = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartTotalCount = (state) =>
  state.cart.items.reduce((sum, item) => sum + item.quantity, 0);
export const selectAppliedCoupon = (state) => state.cart.appliedCoupon;
export const selectCouponError = (state) => state.cart.couponError;
export const selectCartSyncError = (state) => state.cart.syncError;

export function computeCartSummary(items, appliedCouponCode) {
  const mrpTotal = items.reduce((sum, item) => sum + (item.mrp || item.price) * item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const bagDiscount = Math.max(0, mrpTotal - subtotal);

  let couponDiscount = 0;
  let couponDetails = null;
  if (appliedCouponCode && AVAILABLE_COUPONS[appliedCouponCode]) {
    const coupon = AVAILABLE_COUPONS[appliedCouponCode];
    if (subtotal >= coupon.minOrder) {
      couponDiscount = Math.min(coupon.maxDiscount, Math.round(subtotal * coupon.rate));
      couponDetails = coupon;
    }
  }

  const afterCoupon = Math.max(0, subtotal - couponDiscount);
  const deliveryFee = items.length === 0 || afterCoupon >= 999 ? 0 : 99;
  const total = afterCoupon + deliveryFee;
  const totalSavings = bagDiscount + couponDiscount;

  return {
    mrpTotal,
    subtotal,
    bagDiscount,
    couponDiscount,
    couponDetails,
    deliveryFee,
    total,
    totalSavings,
  };
}

export default cartSlice.reducer;
