import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { isSupabaseConfigured } from '../../services/supabaseClient';
import * as wishlistService from '../../services/wishlistService';
import { waitForAuthSync } from '../../hooks/useAuthSync';

export const WISHLIST_STORAGE_KEY = 'ajio_rebuilt_wishlist_v1';

export function loadGuestWishlistFromStorage() {
  try {
    const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveWishlistToStorage(ids) {
  try {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function clearGuestWishlistStorage() {
  try {
    localStorage.removeItem(WISHLIST_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const toggleWishlist = createAsyncThunk(
  'wishlist/toggleWishlist',
  async (productId, { dispatch, getState, rejectWithValue }) => {
    if (!productId) return null;
    const user = getState().auth?.user;

    if (user && isSupabaseConfigured) {
      try {
        await waitForAuthSync();
        const currentUser = getState().auth?.user;
        if (!currentUser) {
          dispatch(toggleWishlistItem({ productId, _persistLocal: true }));
          return productId;
        }
        const wasWishlisted = getState().wishlist.productIds.includes(productId);
        if (wasWishlisted) {
          await wishlistService.removeRemoteWishlistItem(currentUser.id, productId);
        } else {
          await wishlistService.addRemoteWishlistItem(currentUser.id, productId);
        }
        dispatch(toggleWishlistItem({ productId, _persistLocal: false }));
        return productId;
      } catch (err) {
        return rejectWithValue(err?.message || 'Failed to update wishlist in cloud.');
      }
    }

    dispatch(toggleWishlistItem({ productId, _persistLocal: true }));
    return productId;
  }
);

export const removeWishlist = createAsyncThunk(
  'wishlist/removeWishlist',
  async (productId, { dispatch, getState, rejectWithValue }) => {
    if (!productId) return null;
    const user = getState().auth?.user;

    if (user && isSupabaseConfigured) {
      try {
        await waitForAuthSync();
        await wishlistService.removeRemoteWishlistItem(user.id, productId);
        dispatch(removeFromWishlist({ productId, _persistLocal: false }));
        return productId;
      } catch (err) {
        return rejectWithValue(err?.message || 'Failed to remove wishlist item from cloud.');
      }
    }

    dispatch(removeFromWishlist({ productId, _persistLocal: true }));
    return productId;
  }
);

export const clearAllWishlist = createAsyncThunk(
  'wishlist/clearAllWishlist',
  async (_, { dispatch, getState, rejectWithValue }) => {
    const user = getState().auth?.user;

    if (user && isSupabaseConfigured) {
      try {
        await waitForAuthSync();
        await wishlistService.clearRemoteWishlist(user.id);
        dispatch(clearWishlist({ _persistLocal: false }));
        return true;
      } catch (err) {
        return rejectWithValue(err?.message || 'Failed to clear wishlist in cloud.');
      }
    }

    dispatch(clearWishlist({ _persistLocal: true }));
    return true;
  }
);

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    productIds: loadGuestWishlistFromStorage(),
    syncError: null,
  },
  reducers: {
    toggleWishlistItem(state, action) {
      const payload = action.payload;
      const productId = typeof payload === 'object' ? payload.productId : payload;
      const _persistLocal = typeof payload === 'object' ? payload._persistLocal ?? true : true;
      if (!productId) return;
      if (state.productIds.includes(productId)) {
        state.productIds = state.productIds.filter((id) => id !== productId);
      } else {
        state.productIds.push(productId);
      }
      state.syncError = null;
      if (_persistLocal) {
        saveWishlistToStorage(state.productIds);
      }
    },
    addToWishlist(state, action) {
      const payload = action.payload;
      const productId = typeof payload === 'object' ? payload.productId : payload;
      const _persistLocal = typeof payload === 'object' ? payload._persistLocal ?? true : true;
      if (!productId || state.productIds.includes(productId)) return;
      state.productIds.push(productId);
      state.syncError = null;
      if (_persistLocal) {
        saveWishlistToStorage(state.productIds);
      }
    },
    removeFromWishlist(state, action) {
      const payload = action.payload;
      const productId = typeof payload === 'object' ? payload.productId : payload;
      const _persistLocal = typeof payload === 'object' ? payload._persistLocal ?? true : true;
      state.productIds = state.productIds.filter((id) => id !== productId);
      state.syncError = null;
      if (_persistLocal) {
        saveWishlistToStorage(state.productIds);
      }
    },
    clearWishlist(state, action) {
      const _persistLocal = action.payload?._persistLocal ?? true;
      state.productIds = [];
      state.syncError = null;
      if (_persistLocal) {
        saveWishlistToStorage(state.productIds);
      }
    },
    setWishlistFromRemote(state, action) {
      state.productIds = Array.isArray(action.payload) ? action.payload : [];
      state.syncError = null;
    },
    resetWishlistOnLogout(state) {
      state.productIds = [];
      state.syncError = null;
    },
    clearWishlistSyncError(state) {
      state.syncError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(
        (action) => action.type === 'auth/signOut/fulfilled',
        (state) => {
          state.productIds = [];
          state.syncError = null;
        }
      )
      .addMatcher(
        (action) => action.type.startsWith('wishlist/') && action.type.endsWith('/rejected'),
        (state, action) => {
          state.syncError = action.payload || action.error?.message || 'Wishlist sync failed.';
        }
      );
  },
});

export const {
  toggleWishlistItem,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
  setWishlistFromRemote,
  resetWishlistOnLogout,
  clearWishlistSyncError,
} = wishlistSlice.actions;

export const selectWishlistIds = (state) => state.wishlist.productIds;
export const selectWishlistCount = (state) => state.wishlist.productIds.length;
export const selectIsWishlisted = (productId) => (state) =>
  state.wishlist.productIds.includes(productId);
export const selectWishlistSyncError = (state) => state.wishlist.syncError;

export default wishlistSlice.reducer;
