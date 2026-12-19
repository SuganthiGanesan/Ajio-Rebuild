import { configureStore } from '@reduxjs/toolkit';
import uiReducer from './slices/uiSlice';
import catalogReducer from './slices/catalogSlice';
import cartReducer from './slices/cartSlice';
import wishlistReducer from './slices/wishlistSlice';
import authReducer from './slices/authSlice';
import imageSearchReducer from '../features/image-search/imageSearchSlice';

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    catalog: catalogReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    auth: authReducer,
    imageSearch: imageSearchReducer,
  },
});
