import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AlertTriangle, Camera, Info, Search, Tag, X } from 'lucide-react';
import Button from '../../components/common/Button';
import ImageUpload from './ImageUpload';
import ImagePreview from './ImagePreview';
import { validateImageFile } from './imageFeatureExtractor';
import {
  VISUAL_SEARCH_CATEGORIES,
  isExternalVisionModelConfigured,
} from './imageMatchingService';
import {
  clearImageSearch,
  closeImageSearchModal,
  runImageVisualSearch,
  selectImageSearchError,
  selectImageSearchProgress,
  selectImageSearchSelectedCategory,
  selectIsImageSearchOpen,
  setSelectedCategory,
} from './imageSearchSlice';

export default function ImageSearch() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isOpen = useSelector(selectIsImageSearchOpen);
  const selectedCategory = useSelector(selectImageSearchSelectedCategory);
  const progressMessage = useSelector(selectImageSearchProgress);
  const storeError = useSelector(selectImageSearchError);

  const [pendingFile, setPendingFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [localError, setLocalError] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (!pendingFile) {
      setPreviewUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(pendingFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [pendingFile]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && isOpen) {
        dispatch(closeImageSearchModal());
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, dispatch]);

  if (!isOpen) return null;

  const hasVisionModel = isExternalVisionModelConfigured();
  const specificCategories = VISUAL_SEARCH_CATEGORIES.filter((c) => c.id !== 'all');
  const allOption = VISUAL_SEARCH_CATEGORIES.find((c) => c.id === 'all');

  const handleSelectFile = (file) => {
    const err = validateImageFile(file);
    if (err) {
      setLocalError(err);
      return;
    }
    setLocalError('');
    setPendingFile(file);
  };

  const handleRemoveFile = () => {
    setPendingFile(null);
    setLocalError('');
  };

  const handleSelectCategory = (categoryId) => {
    dispatch(setSelectedCategory(categoryId));
    if (localError) setLocalError('');
  };

  const handleSearchByImage = async () => {
    if (!pendingFile) {
      setLocalError('Please upload an image before searching.');
      return;
    }
    if (!hasVisionModel && !selectedCategory) {
      setLocalError(
        'Please select the item category below (for example: Footwear, Tops, Bottoms, Dresses, or Accessories) so we match only within that category.'
      );
      return;
    }

    setLocalError('');
    setSearching(true);
    try {
      await dispatch(
        runImageVisualSearch({ file: pendingFile, categoryId: selectedCategory })
      ).unwrap();
      dispatch(closeImageSearchModal());
      setPendingFile(null);
      navigate('/image-search');
    } catch (err) {
      setLocalError(
        typeof err === 'string' ? err : err?.message || 'Could not analyze uploaded image.'
      );
    } finally {
      setSearching(false);
    }
  };

  const handleClearAndClose = () => {
    setPendingFile(null);
    setLocalError('');
    dispatch(clearImageSearch());
    dispatch(closeImageSearchModal());
  };

  const activeError = localError || storeError;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Visual Similarity Search"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <div
        className="fixed inset-0 bg-slate-900/55 backdrop-blur-[1px]"
        onClick={() => dispatch(closeImageSearchModal())}
        aria-hidden="true"
      />

      <div className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-lg border border-slate-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-[#2c4152] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <Camera className="h-5 w-5 text-[#e2c275]" />
            <div>
              <h2 className="text-sm sm:text-base font-bold">Visual Similarity Search</h2>
              <p className="text-[11px] text-white/75">
                CLIP Vision Embeddings (ViT-B/32) · Category-Filtered Matching
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dispatch(closeImageSearchModal())}
            aria-label="Close image search dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/80 hover:bg-white/15 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {activeError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-sm border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" />
              <span>{activeError}</span>
            </div>
          )}

          {/* Step 1: Upload or Preview */}
          {!pendingFile ? (
            <ImageUpload
              onFileSelected={handleSelectFile}
              onValidationError={setLocalError}
            />
          ) : (
            <ImagePreview
              previewUrl={previewUrl}
              fileName={pendingFile.name}
              fileSize={pendingFile.size}
              onReplaceFile={handleSelectFile}
              onRemove={handleRemoveFile}
            />
          )}

          {/* Step 2: Explicit Category Selection Fallback */}
          <div className="rounded-md border border-slate-200 bg-[#f8f9fa] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2c4152]">
                <Tag className="h-3.5 w-3.5 text-[#866528]" />
                Select Product Category {!hasVisionModel && <span className="text-red-600">*</span>}
              </span>
              {selectedCategory && (
                <button
                  type="button"
                  onClick={() => handleSelectCategory('')}
                  className="text-[11px] font-semibold text-slate-500 hover:text-[#2c4152] underline cursor-pointer"
                >
                  Clear selection
                </button>
              )}
            </div>

            {!hasVisionModel && (
              <p className="text-[11px] text-slate-600">
                Automatic object recognition requires a vision model (not connected). Selecting the
                category ensures shoes match Footwear only—not shirts or trousers.
              </p>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {specificCategories.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    aria-pressed={active}
                    title={cat.hint}
                    className={`rounded-sm border px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#2c4152] bg-[#2c4152] text-white'
                        : 'border-slate-300 bg-white text-[#2c4152] hover:border-[#2c4152]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {allOption && (
              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={() => handleSelectCategory(allOption.id)}
                  aria-pressed={selectedCategory === allOption.id}
                  className={`w-full rounded-sm border px-3 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                    selectedCategory === allOption.id
                      ? 'border-[#866528] bg-[#866528] text-white'
                      : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400'
                  }`}
                >
                  {allOption.label} — {allOption.hint}
                </button>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 rounded-sm border border-slate-200 bg-white px-3 py-2 text-[11px] text-slate-600">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#866528]" />
            <span>
              {searching && progressMessage
                ? progressMessage
                : 'Runs local CLIP (Xenova/clip-vit-base-patch32) 512-dim image embeddings off-thread in a Web Worker and ranks items via cosine similarity against actual product photos within your selected category.'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearAndClose}
            >
              Clear
            </Button>

            <Button
              type="button"
              variant="accent"
              size="md"
              disabled={!pendingFile || !selectedCategory || searching}
              onClick={handleSearchByImage}
            >
              <Search className="h-4 w-4" />
              {searching ? 'Matching Embeddings...' : 'Search by Image'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
