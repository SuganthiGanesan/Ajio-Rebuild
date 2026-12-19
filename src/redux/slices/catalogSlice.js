import { createSlice } from '@reduxjs/toolkit';

const initialFilters = {
  query: '',
  categories: [],
  subCategory: '',
  collection: '',
  brands: [],
  priceRanges: [],
  sizes: [],
  colors: [],
  genders: [],
};

const catalogSlice = createSlice({
  name: 'catalog',
  initialState: {
    filters: initialFilters,
    sortBy: 'popularity',
  },
  reducers: {
    toggleFilterValue(state, action) {
      const { group, value } = action.payload;
      const list = state.filters[group];
      if (!Array.isArray(list)) return;
      if (list.includes(value)) {
        state.filters[group] = list.filter((item) => item !== value);
      } else {
        state.filters[group] = [...list, value];
      }
    },
    setCatalogQuery(state, action) {
      state.filters.query = action.payload;
    },
    setSubCategory(state, action) {
      state.filters.subCategory = action.payload;
    },
    setCollectionFilter(state, action) {
      state.filters.collection = action.payload;
    },
    setSortBy(state, action) {
      state.sortBy = action.payload;
    },
    setRoutePresetFilters(state, action) {
      const {
        categories = [],
        brands = [],
        genders = [],
        subCategory = '',
        collection = '',
        query = '',
      } = action.payload;
      state.filters = {
        ...initialFilters,
        categories,
        brands,
        genders,
        subCategory,
        collection,
        query,
      };
    },
    clearAllFilters(state) {
      state.filters = { ...initialFilters };
    },
  },
});

export const {
  toggleFilterValue,
  setCatalogQuery,
  setSubCategory,
  setCollectionFilter,
  setSortBy,
  setRoutePresetFilters,
  clearAllFilters,
} = catalogSlice.actions;

export default catalogSlice.reducer;
