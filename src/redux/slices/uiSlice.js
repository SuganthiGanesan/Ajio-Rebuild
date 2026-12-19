import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  activeMegaMenuId: null,
  isMobileMenuOpen: false,
  searchQuery: '',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setActiveMegaMenuId(state, action) {
      state.activeMegaMenuId = action.payload;
    },
    closeMegaMenu(state) {
      state.activeMegaMenuId = null;
    },
    openMobileMenu(state) {
      state.isMobileMenuOpen = true;
    },
    closeMobileMenu(state) {
      state.isMobileMenuOpen = false;
    },
    toggleMobileMenu(state) {
      state.isMobileMenuOpen = !state.isMobileMenuOpen;
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
  },
});

export const {
  setActiveMegaMenuId,
  closeMegaMenu,
  openMobileMenu,
  closeMobileMenu,
  toggleMobileMenu,
  setSearchQuery,
} = uiSlice.actions;

export default uiSlice.reducer;
