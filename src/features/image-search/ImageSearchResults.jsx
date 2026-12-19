import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertTriangle,
  Camera,
  Check,
  ExternalLink,
  ShoppingBag,
  Tag,
  Trash2,
} from 'lucide-react';
import Container from '../../components/common/Container';
import Breadcrumbs from '../../components/common/Breadcrumbs';
import Button from '../../components/common/Button';
import ProductCard from '../../components/product/ProductCard';
import FilterPanel from '../catalog/FilterPanel';
import FilterDrawer from '../catalog/FilterDrawer';
import SortBar from '../catalog/SortBar';
import ActiveFilterChips from '../catalog/ActiveFilterChips';
import { addItemToCart } from '../../redux/slices/cartSlice';
import { buildCartPayload, getDefaultValidVariant } from '../../utils/cartHelpers';
import { extractFacetOptions, filterAndSortProducts } from '../../utils/catalogFilters';
import { VISUAL_SEARCH_CATEGORIES } from './imageMatchingService';
import {
  changeImageSearchCategory,
  clearImageSearch,
  openImageSearchModal,
  selectImageSearchCategoryInfo,
  selectImageSearchError,
  selectImageSearchFeatures,
  selectImageSearchProgress,
  selectImageSearchResults,
  selectImageSearchStatus,
  selectImageSearchUploaded,
} from './imageSearchSlice';

const INITIAL_FILTERS = {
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

export default function ImageSearchResults() {
  const dispatch = useDispatch();
  const uploadedImage = useSelector(selectImageSearchUploaded);
  const categoryInfo = useSelector(selectImageSearchCategoryInfo);
  const features = useSelector(selectImageSearchFeatures);
  const rawResults = useSelector(selectImageSearchResults);
  const status = useSelector(selectImageSearchStatus);
  const progressMessage = useSelector(selectImageSearchProgress);
  const error = useSelector(selectImageSearchError);

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sortBy, setSortBy] = useState('similarity');
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [bagFeedback, setBagFeedback] = useState({});
  const [pendingCategory, setPendingCategory] = useState('');

  const activeCategoryId = pendingCategory || categoryInfo?.categoryId || '';
  const categoryLabel = categoryInfo?.categoryLabel || 'Selected Category';

  const rawProducts = useMemo(() => rawResults.map((r) => r.product), [rawResults]);
  const metaByProductId = useMemo(
    () => new Map(rawResults.map((r) => [r.product.id, r])),
    [rawResults]
  );

  const facets = useMemo(() => extractFacetOptions(rawProducts), [rawProducts]);

  const filteredEntries = useMemo(() => {
    const effectiveSort = sortBy === 'similarity' ? 'popularity' : sortBy;
    const filteredProducts = filterAndSortProducts(rawProducts, {
      ...filters,
      sortBy: effectiveSort,
    });

    if (sortBy === 'similarity') {
      const allowedIds = new Set(filteredProducts.map((p) => p.id));
      return rawResults.filter((entry) => allowedIds.has(entry.product.id));
    }

    return filteredProducts
      .map((product) => metaByProductId.get(product.id))
      .filter(Boolean);
  }, [rawProducts, rawResults, metaByProductId, filters, sortBy]);

  const activeFilterCount =
    filters.categories.length +
    filters.genders.length +
    filters.brands.length +
    filters.priceRanges.length +
    filters.sizes.length +
    filters.colors.length;

  const handleToggleFilter = (group, value) => {
    setFilters((prev) => {
      const list = prev[group];
      if (!Array.isArray(list)) return prev;
      const nextList = list.includes(value)
        ? list.filter((item) => item !== value)
        : [...list, value];
      return { ...prev, [group]: nextList };
    });
  };

  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
    setSortBy('similarity');
  };

  const handleCategorySwitch = (nextCategoryId, ignoreThreshold = false) => {
    if (!nextCategoryId) return;
    setFilters(INITIAL_FILTERS);
    setSortBy('similarity');
    setPendingCategory(nextCategoryId);
    dispatch(changeImageSearchCategory({ categoryId: nextCategoryId, ignoreThreshold }));
  };

  const handleAddToBag = async (product) => {
    const variant = getDefaultValidVariant(product);
    if (!variant.valid) {
      setBagFeedback((prev) => ({
        ...prev,
        [product.id]: { ok: false, msg: 'Out of stock' },
      }));
      return;
    }
    try {
      await dispatch(addItemToCart(buildCartPayload(product, variant))).unwrap();
      setBagFeedback((prev) => ({
        ...prev,
        [product.id]: { ok: true, msg: `Added (${variant.size})` },
      }));
    } catch (err) {
      setBagFeedback((prev) => ({
        ...prev,
        [product.id]: {
          ok: false,
          msg: typeof err === 'string' ? err : 'Failed to add',
        },
      }));
    }
  };

  return (
    <Container className="py-6 sm:py-8">
      <Breadcrumbs items={[{ label: 'Visual Similarity Search' }]} />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold uppercase tracking-wide text-[#2c4152]">
            Visual Similarity Search
          </h1>
          <p className="mt-0.5 text-xs text-slate-500">
            Ranked via CLIP (ViT-B/32) 512-dim visual embedding cosine similarity against real product photos.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => dispatch(openImageSearchModal())}
          >
            <Camera className="h-3.5 w-3.5" />
            Search Another Image
          </Button>
          {uploadedImage && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                handleClearFilters();
                setPendingCategory('');
                dispatch(clearImageSearch());
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Image Search
            </Button>
          )}
        </div>
      </div>

      {status === 'loading' ? (
        <div className="rounded-lg border border-slate-200 bg-[#f8f9fa] px-6 py-16 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#2c4152]" />
          <p className="mt-3 text-xs font-medium text-slate-600">
            {progressMessage || `Computing CLIP cosine similarity within ${categoryLabel}...`}
          </p>
        </div>
      ) : status === 'error' && error ? (
        <div className="rounded-md border border-red-200 bg-red-50 p-6 text-center">
          <AlertTriangle className="mx-auto h-8 w-8 text-red-700" />
          <h2 className="mt-2 text-base font-bold text-red-900">Image Processing Error</h2>
          <p className="mt-1 text-xs text-red-800">{error}</p>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => dispatch(openImageSearchModal())}
            className="mt-4"
          >
            Try Another Image
          </Button>
        </div>
      ) : !uploadedImage ? (
        <div className="rounded-lg border border-slate-200 bg-[#f8f9fa] px-6 py-16 text-center">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#2c4152] shadow-xs">
            <Camera className="h-7 w-7" />
          </span>
          <h2 className="mt-4 text-lg font-bold text-[#2c4152]">No Image Uploaded Yet</h2>
          <p className="mt-1.5 mx-auto max-w-md text-xs sm:text-sm text-slate-600">
            Upload a JPG, PNG, or WEBP photo and choose the category to find visually similar styles.
          </p>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={() => dispatch(openImageSearchModal())}
            className="mt-5"
          >
            <Camera className="h-4 w-4" />
            Upload Image to Search
          </Button>
        </div>
      ) : (
        <>
          {/* Uploaded Query Card + Category Banner & Change Category Control */}
          <section className="mb-6 rounded-md border border-slate-200 bg-[#f8f9fa] p-4 space-y-4">
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <img
                src={uploadedImage.dataUrl}
                alt="Uploaded visual search query"
                className="h-24 w-20 shrink-0 rounded-sm border border-slate-200 bg-white object-cover"
              />
              <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="inline-flex items-center gap-1 rounded-sm bg-[#2c4152] px-2.5 py-0.5 text-[11px] font-bold text-white">
                    <Tag className="h-3 w-3 text-[#e2c275]" />
                    {categoryInfo?.source === 'model'
                      ? `Detected category: ${categoryLabel}`
                      : `Detected category: ${categoryLabel} (Manual selection)`}
                  </span>
                </div>

                <p className="truncate text-sm font-semibold text-[#2c4152]">
                  {uploadedImage.fileName} ({uploadedImage.width} × {uploadedImage.height} px)
                </p>

                {features?.paletteHexes?.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 text-xs text-slate-600">
                    <span>Extracted Palette:</span>
                    {features.paletteHexes.map((hex) => (
                      <span
                        key={hex}
                        className="inline-flex items-center gap-1 rounded-sm border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-mono text-[#2c4152]"
                      >
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full border border-slate-300"
                          style={{ backgroundColor: hex }}
                        />
                        {hex}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-center sm:text-right shrink-0">
                <p className="text-lg font-bold text-[#2c4152]">{filteredEntries.length}</p>
                <p className="text-[11px] text-slate-500">
                  {filteredEntries.length === 1 ? 'Matching Product' : 'Matching Products'}
                </p>
              </div>
            </div>

            {/* Inline Change Category & Search Again Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-3 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <label htmlFor="change-image-category" className="font-semibold text-[#2c4152]">
                  Change category:
                </label>
                <select
                  id="change-image-category"
                  value={activeCategoryId}
                  onChange={(e) => handleCategorySwitch(e.target.value, false)}
                  aria-label="Change visual search category"
                  className="rounded-sm border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-[#2c4152] focus:border-[#2c4152] focus:outline-none cursor-pointer"
                >
                  {VISUAL_SEARCH_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleCategorySwitch(activeCategoryId, false)}
                >
                  Search Again
                </Button>
              </div>

              <p className="text-[11px] text-slate-500">
                Only products within <strong>{categoryLabel}</strong> are shown.
              </p>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Desktop Filters */}
            <aside className="hidden lg:block lg:col-span-3">
              <div className="sticky top-28 rounded-sm border border-slate-200 bg-white p-4">
                <FilterPanel
                  facets={facets}
                  filters={filters}
                  onToggleFilter={handleToggleFilter}
                  onClearAll={handleClearFilters}
                  activeCount={activeFilterCount}
                />
              </div>
            </aside>

            {/* Results Column */}
            <div className="lg:col-span-9 space-y-4">
              <SortBar
                totalCount={filteredEntries.length}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onOpenMobileFilters={() => setIsMobileFilterOpen(true)}
                activeFilterCount={activeFilterCount}
                extraSortOptions={[{ value: 'similarity', label: 'Visual Similarity' }]}
              />

              <ActiveFilterChips
                filters={filters}
                onRemoveArrayFilter={handleToggleFilter}
                onClearQuery={() => {}}
                onClearSubCategory={() => {}}
                onClearCollection={() => {}}
                onClearAll={handleClearFilters}
              />

              {filteredEntries.length === 0 ? (
                <div className="rounded-md border border-slate-200 bg-[#f8f9fa] px-6 py-12 text-center">
                  <p className="text-base font-bold text-[#2c4152]">
                    No Matching Products Found in {categoryLabel}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    None of the items in {categoryLabel} met the close colour-similarity threshold or active sidebar filters.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {activeFilterCount > 0 && (
                      <Button type="button" variant="outline" size="sm" onClick={handleClearFilters}>
                        Clear Filters
                      </Button>
                    )}
                    {rawEntriesEmpty(rawResults) && activeCategoryId !== 'all' && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleCategorySwitch(activeCategoryId, true)}
                      >
                        Show All {categoryLabel} Items
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={() => dispatch(openImageSearchModal())}
                    >
                      Search Another Image
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
                  {filteredEntries.map(({ product, similarityScore }) => {
                    const statusEntry = bagFeedback[product.id];
                    const variant = getDefaultValidVariant(product);

                    return (
                      <div key={product.id} className="flex flex-col">
                        <div className="flex items-center justify-between rounded-t-sm border border-b-0 border-slate-200 bg-[#f8f9fa] px-2.5 py-1 text-[10px]">
                          <span className="font-bold text-[#2c4152]">
                            {similarityScore}% Visual Match
                          </span>
                          <span className="truncate pl-1 text-slate-500">CLIP Cosine</span>
                        </div>

                        <div className="flex-1">
                          <ProductCard product={product} />
                        </div>

                        <div className="mt-1.5 flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={!variant.valid}
                            onClick={() => handleAddToBag(product)}
                            aria-label={`Add ${product.title} to bag`}
                            className="inline-flex flex-1 items-center justify-center gap-1 rounded-sm bg-[#2c4152] px-2 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#1e2d3a] disabled:opacity-45 cursor-pointer"
                          >
                            {statusEntry?.ok ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <ShoppingBag className="h-3 w-3" />
                            )}
                            <span>
                              {variant.valid
                                ? statusEntry?.ok
                                  ? statusEntry.msg
                                  : 'Add to Bag'
                                : 'Out of Stock'}
                            </span>
                          </button>

                          <Link
                            to={`/product/${product.slug}`}
                            aria-label={`View ${product.title}`}
                            className="inline-flex items-center justify-center rounded-sm border border-slate-300 bg-white px-2 py-1.5 text-[11px] font-semibold text-[#2c4152] hover:border-[#2c4152]"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </Link>
                        </div>

                        {statusEntry && !statusEntry.ok && (
                          <p className="mt-1 text-[10px] font-medium text-red-700">
                            {statusEntry.msg}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <FilterDrawer
            isOpen={isMobileFilterOpen}
            onClose={() => setIsMobileFilterOpen(false)}
            facets={facets}
            filters={filters}
            onToggleFilter={handleToggleFilter}
            onClearAll={handleClearFilters}
            activeCount={activeFilterCount}
            resultCount={filteredEntries.length}
          />
        </>
      )}
    </Container>
  );
}

function rawEntriesEmpty(entries) {
  return !Array.isArray(entries) || entries.length === 0;
}
