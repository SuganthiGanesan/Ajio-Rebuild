import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { isSupabaseConfigured } from '../services/supabaseClient';
import { getCurrentSession, subscribeToAuthChanges } from '../services/authService';
import { ensureUserProfile } from '../services/profileService';
import { mergeGuestCartWithRemote } from '../services/cartService';
import { mergeGuestWishlistWithRemote } from '../services/wishlistService';
import {
  clearAuthState,
  loadProfileAndAddresses,
  setAuthError,
  setAuthInitialized,
  setAuthSession,
  setSyncStatus,
} from '../redux/slices/authSlice';
import {
  clearGuestCartStorage,
  loadGuestCartFromStorage,
  resetCartOnLogout,
  setCartFromRemote,
} from '../redux/slices/cartSlice';
import {
  clearGuestWishlistStorage,
  loadGuestWishlistFromStorage,
  resetWishlistOnLogout,
  setWishlistFromRemote,
} from '../redux/slices/wishlistSlice';

// Module-level coordinator prevents React StrictMode unmount/remount from
// cancelling in-flight Supabase hydration or skipping a second hydration pass.
let activeSyncUserId = null;
let activeSyncPromise = null;
let hydratedUserId = null;

export async function waitForAuthSync() {
  if (activeSyncPromise) {
    try {
      await activeSyncPromise;
    } catch {
      // Errors are recorded in authSlice and thrown cleanly by individual calls if needed
    }
  }
}

export function resetAuthSyncTracker() {
  activeSyncUserId = null;
  activeSyncPromise = null;
  hydratedUserId = null;
}

/**
 * Synchronizes Supabase Auth session, profile/addresses, and merges guest
 * localStorage cart/wishlist into PostgreSQL on login or page refresh.
 */
export default function useAuthSync() {
  const dispatch = useDispatch();

  useEffect(() => {
    let mounted = true;

    async function syncAuthenticatedUser(session) {
      const userId = session?.user?.id;
      if (!userId) return;

      dispatch(setAuthSession(session));

      if (hydratedUserId === userId) {
        dispatch(setSyncStatus('synced'));
        return;
      }

      if (activeSyncPromise && activeSyncUserId === userId) {
        return activeSyncPromise;
      }

      activeSyncUserId = userId;
      dispatch(setSyncStatus('syncing'));

      activeSyncPromise = (async () => {
        try {
          // Ensure profiles row exists first so FK-constrained tables (cart_items, wishlist_items) never fail
          await ensureUserProfile(session.user);

          const guestCart = loadGuestCartFromStorage();
          const guestWishlist = loadGuestWishlistFromStorage();

          const [, mergedCart, mergedWishlist] = await Promise.all([
            dispatch(loadProfileAndAddresses(userId)),
            mergeGuestCartWithRemote(userId, guestCart),
            mergeGuestWishlistWithRemote(userId, guestWishlist),
          ]);

          // Guard against logout completing while hydration request was in flight
          if (activeSyncUserId !== userId) return;

          hydratedUserId = userId;
          dispatch(setCartFromRemote(mergedCart));
          dispatch(setWishlistFromRemote(mergedWishlist));

          // Only clear guest localStorage after Supabase merge succeeds and hydrates Redux
          clearGuestCartStorage();
          clearGuestWishlistStorage();
          dispatch(setSyncStatus('synced'));
        } catch (err) {
          if (activeSyncUserId !== userId) return;
          hydratedUserId = null;
          dispatch(setSyncStatus('error'));
          dispatch(setAuthError(err?.message || 'Could not synchronize account data.'));
        } finally {
          if (activeSyncUserId === userId) {
            activeSyncPromise = null;
          }
        }
      })();

      return activeSyncPromise;
    }

    function handleSignedOut() {
      const hadSession = Boolean(hydratedUserId || activeSyncUserId);
      resetAuthSyncTracker();
      dispatch(clearAuthState());
      if (hadSession) {
        dispatch(resetCartOnLogout());
        dispatch(resetWishlistOnLogout());
      }
    }

    if (!isSupabaseConfigured) {
      dispatch(setAuthInitialized(true));
      return undefined;
    }

    getCurrentSession()
      .then((session) => {
        if (!mounted) return;
        if (session?.user) {
          syncAuthenticatedUser(session);
        } else {
          dispatch(setAuthInitialized(true));
        }
      })
      .catch((err) => {
        if (!mounted) return;
        dispatch(setAuthError(err?.message || 'Failed to restore authentication session.'));
        dispatch(setAuthInitialized(true));
      });

    const unsubscribe = subscribeToAuthChanges((event, session) => {
      if (event === 'SIGNED_OUT' || !session?.user) {
        handleSignedOut();
      } else {
        syncAuthenticatedUser(session);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [dispatch]);
}
