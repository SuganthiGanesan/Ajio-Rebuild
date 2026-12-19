import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { getAllProducts } from '../../services/catalogService';
import { extractImageFeatures } from './imageFeatureExtractor';
import {
  CLIP_MODEL_ID,
  identifyImageCategory,
  runClipVisualMatching,
} from './imageMatchingService';

export const runImageVisualSearch = createAsyncThunk(
  'imageSearch/runImageVisualSearch',
  async ({ file, categoryId, ignoreThreshold = false }, { dispatch, rejectWithValue }) => {
    try {
      const categoryResult = await identifyImageCategory({ selectedCategory: categoryId });
      if (!categoryResult.resolved) {
        return rejectWithValue(categoryResult.reason);
      }

      dispatch(setImageSearchProgress('Reading image metadata...'));
      const { uploadedImage, features } = await extractImageFeatures(file);

      const { queryVector, matches, modelId, skippedImageCount } = await runClipVisualMatching({
        queryDataUrl: uploadedImage.dataUrl,
        allProducts: getAllProducts(),
        categoryId: categoryResult.categoryId,
        ignoreThreshold,
        onProgress: (msg) => dispatch(setImageSearchProgress(msg)),
      });

      return {
        uploadedImage,
        extractedFeatures: {
          ...features,
          clipVector: queryVector,
          modelId,
          skippedImageCount,
        },
        categoryInfo: {
          categoryId: categoryResult.categoryId,
          categoryLabel: categoryResult.categoryLabel,
          source: categoryResult.source,
        },
        results: matches,
      };
    } catch (err) {
      return rejectWithValue(err?.message || 'Unable to compute visual embedding search.');
    }
  }
);

export const changeImageSearchCategory = createAsyncThunk(
  'imageSearch/changeImageSearchCategory',
  async ({ categoryId, ignoreThreshold = false }, { dispatch, getState, rejectWithValue }) => {
    try {
      const { uploadedImage, extractedFeatures } = getState().imageSearch || {};
      if (!uploadedImage?.dataUrl) {
        return rejectWithValue('Please upload an image first.');
      }

      const categoryResult = await identifyImageCategory({ selectedCategory: categoryId });
      if (!categoryResult.resolved) {
        return rejectWithValue(categoryResult.reason);
      }

      // Reuse already-computed query CLIP embedding if available!
      const { matches, modelId, skippedImageCount } = await runClipVisualMatching({
        queryDataUrl: uploadedImage.dataUrl,
        existingQueryVector: extractedFeatures?.clipVector || null,
        allProducts: getAllProducts(),
        categoryId: categoryResult.categoryId,
        ignoreThreshold,
        onProgress: (msg) => dispatch(setImageSearchProgress(msg)),
      });

      return {
        categoryInfo: {
          categoryId: categoryResult.categoryId,
          categoryLabel: categoryResult.categoryLabel,
          source: categoryResult.source,
        },
        modelId,
        skippedImageCount,
        results: matches,
      };
    } catch (err) {
      return rejectWithValue(err?.message || 'Unable to re-run CLIP visual search for this category.');
    }
  }
);

const initialState = {
  isModalOpen: false,
  selectedCategory: '',
  categoryInfo: null,
  uploadedImage: null,
  extractedFeatures: null,
  results: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'error'
  progressMessage: '',
  error: null,
};

const imageSearchSlice = createSlice({
  name: 'imageSearch',
  initialState,
  reducers: {
    openImageSearchModal(state) {
      state.isModalOpen = true;
      state.error = null;
    },
    closeImageSearchModal(state) {
      state.isModalOpen = false;
    },
    setSelectedCategory(state, action) {
      state.selectedCategory = action.payload || '';
      state.error = null;
    },
    setImageSearchProgress(state, action) {
      state.progressMessage = action.payload || '';
    },
    clearImageSearch(state) {
      state.selectedCategory = '';
      state.categoryInfo = null;
      state.uploadedImage = null;
      state.extractedFeatures = null;
      state.results = [];
      state.status = 'idle';
      state.progressMessage = '';
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(runImageVisualSearch.pending, (state) => {
        state.status = 'loading';
        state.progressMessage = `Preparing ${CLIP_MODEL_ID}...`;
        state.error = null;
      })
      .addCase(runImageVisualSearch.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.progressMessage = '';
        state.uploadedImage = action.payload.uploadedImage;
        state.extractedFeatures = action.payload.extractedFeatures;
        state.categoryInfo = action.payload.categoryInfo;
        state.selectedCategory = action.payload.categoryInfo.categoryId;
        state.results = action.payload.results || [];
        state.error = null;
      })
      .addCase(runImageVisualSearch.rejected, (state, action) => {
        state.status = 'error';
        state.progressMessage = '';
        state.error = action.payload || action.error?.message || 'Visual search failed.';
      })
      .addCase(changeImageSearchCategory.pending, (state) => {
        state.status = 'loading';
        state.progressMessage = 'Matching against category CLIP embeddings...';
        state.error = null;
      })
      .addCase(changeImageSearchCategory.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.progressMessage = '';
        state.categoryInfo = action.payload.categoryInfo;
        state.selectedCategory = action.payload.categoryInfo.categoryId;
        state.results = action.payload.results || [];
        state.error = null;
      })
      .addCase(changeImageSearchCategory.rejected, (state, action) => {
        state.status = 'error';
        state.progressMessage = '';
        state.error = action.payload || action.error?.message || 'Category update failed.';
      });
  },
});

export const {
  openImageSearchModal,
  closeImageSearchModal,
  setSelectedCategory,
  setImageSearchProgress,
  clearImageSearch,
} = imageSearchSlice.actions;

export const selectIsImageSearchOpen = (state) => state.imageSearch.isModalOpen;
export const selectImageSearchSelectedCategory = (state) => state.imageSearch.selectedCategory;
export const selectImageSearchCategoryInfo = (state) => state.imageSearch.categoryInfo;
export const selectImageSearchUploaded = (state) => state.imageSearch.uploadedImage;
export const selectImageSearchFeatures = (state) => state.imageSearch.extractedFeatures;
export const selectImageSearchResults = (state) => state.imageSearch.results;
export const selectImageSearchStatus = (state) => state.imageSearch.status;
export const selectImageSearchProgress = (state) => state.imageSearch.progressMessage;
export const selectImageSearchError = (state) => state.imageSearch.error;

export default imageSearchSlice.reducer;
