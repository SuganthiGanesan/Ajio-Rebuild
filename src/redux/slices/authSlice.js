import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as authService from '../../services/authService';
import * as profileService from '../../services/profileService';

export const loadProfileAndAddresses = createAsyncThunk(
  'auth/loadProfileAndAddresses',
  async (userId, { rejectWithValue }) => {
    try {
      const [profile, addresses] = await Promise.all([
        profileService.fetchUserProfile(userId),
        profileService.fetchUserAddresses(userId),
      ]);
      return { profile, addresses };
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to load profile.');
    }
  }
);

export const saveUserProfile = createAsyncThunk(
  'auth/saveUserProfile',
  async ({ userId, updates }, { rejectWithValue }) => {
    try {
      const profile = await profileService.updateUserProfile(userId, updates);
      return profile;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to update profile.');
    }
  }
);

export const addUserAddress = createAsyncThunk(
  'auth/addUserAddress',
  async ({ userId, address }, { rejectWithValue }) => {
    try {
      const created = await profileService.createUserAddress(userId, address);
      return created;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to save address.');
    }
  }
);

export const removeUserAddress = createAsyncThunk(
  'auth/removeUserAddress',
  async ({ userId, addressId }, { rejectWithValue }) => {
    try {
      await profileService.deleteUserAddress(userId, addressId);
      return addressId;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to delete address.');
    }
  }
);

export const editUserAddress = createAsyncThunk(
  'auth/editUserAddress',
  async ({ userId, addressId, address }, { rejectWithValue }) => {
    try {
      const updated = await profileService.updateUserAddress(userId, addressId, address);
      return updated;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to update address.');
    }
  }
);

export const makeDefaultAddress = createAsyncThunk(
  'auth/makeDefaultAddress',
  async ({ userId, addressId }, { rejectWithValue }) => {
    try {
      const updated = await profileService.setDefaultUserAddress(userId, addressId);
      return updated;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to set default address.');
    }
  }
);

export const signOut = createAsyncThunk(
  'auth/signOut',
  async (_, { rejectWithValue }) => {
    try {
      await authService.signOutUser();
      return true;
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to sign out.');
    }
  }
);

const initialState = {
  user: null,
  session: null,
  profile: null,
  addresses: [],
  initialized: false,
  syncStatus: 'idle', // 'idle' | 'syncing' | 'synced' | 'error'
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthSession(state, action) {
      const session = action.payload || null;
      state.session = session;
      state.user = session?.user || null;
      state.initialized = true;
      state.error = null;
    },
    setAuthInitialized(state, action) {
      state.initialized = Boolean(action.payload);
    },
    setSyncStatus(state, action) {
      state.syncStatus = action.payload;
    },
    setAuthError(state, action) {
      state.error = action.payload || null;
    },
    clearAuthState(state) {
      state.user = null;
      state.session = null;
      state.profile = null;
      state.addresses = [];
      state.initialized = true;
      state.syncStatus = 'idle';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadProfileAndAddresses.fulfilled, (state, action) => {
        state.profile = action.payload.profile;
        state.addresses = action.payload.addresses || [];
      })
      .addCase(loadProfileAndAddresses.rejected, (state, action) => {
        state.error = action.payload || 'Could not load profile.';
      })
      .addCase(saveUserProfile.fulfilled, (state, action) => {
        state.profile = action.payload;
        state.error = null;
      })
      .addCase(saveUserProfile.rejected, (state, action) => {
        state.error = action.payload || 'Could not update profile.';
      })
      .addCase(addUserAddress.fulfilled, (state, action) => {
        if (action.payload?.is_default) {
          state.addresses = state.addresses.map((addr) => ({ ...addr, is_default: false }));
        }
        state.addresses = [action.payload, ...state.addresses];
        state.error = null;
      })
      .addCase(addUserAddress.rejected, (state, action) => {
        state.error = action.payload || 'Could not add address.';
      })
      .addCase(removeUserAddress.fulfilled, (state, action) => {
        state.addresses = state.addresses.filter((addr) => addr.id !== action.payload);
      })
      .addCase(removeUserAddress.rejected, (state, action) => {
        state.error = action.payload || 'Could not remove address.';
      })
      .addCase(editUserAddress.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated) return;
        state.addresses = state.addresses
          .map((addr) => {
            if (addr.id === updated.id) return updated;
            return updated.is_default ? { ...addr, is_default: false } : addr;
          })
          .sort((a, b) => Number(b.is_default) - Number(a.is_default));
        state.error = null;
      })
      .addCase(editUserAddress.rejected, (state, action) => {
        state.error = action.payload || 'Could not update address.';
      })
      .addCase(makeDefaultAddress.fulfilled, (state, action) => {
        const updated = action.payload;
        if (!updated) return;
        state.addresses = state.addresses
          .map((addr) =>
            addr.id === updated.id ? { ...updated, is_default: true } : { ...addr, is_default: false }
          )
          .sort((a, b) => Number(b.is_default) - Number(a.is_default));
        state.error = null;
      })
      .addCase(makeDefaultAddress.rejected, (state, action) => {
        state.error = action.payload || 'Could not mark address as default.';
      })
      .addCase(signOut.fulfilled, (state) => {
        state.user = null;
        state.session = null;
        state.profile = null;
        state.addresses = [];
        state.initialized = true;
        state.syncStatus = 'idle';
        state.error = null;
      });
  },
});

export const {
  setAuthSession,
  setAuthInitialized,
  setSyncStatus,
  setAuthError,
  clearAuthState,
} = authSlice.actions;

export const selectAuthUser = (state) => state.auth.user;
export const selectAuthSession = (state) => state.auth.session;
export const selectUserProfile = (state) => state.auth.profile;
export const selectUserAddresses = (state) => state.auth.addresses;
export const selectAuthInitialized = (state) => state.auth.initialized;
export const selectAuthSyncStatus = (state) => state.auth.syncStatus;
export const selectAuthError = (state) => state.auth.error;
export const selectIsAuthenticated = (state) => Boolean(state.auth.user);

export default authSlice.reducer;
